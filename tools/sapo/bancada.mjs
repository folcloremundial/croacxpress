// Bancada de testes do Correio do Brejo (Playwright + Chromium sem tela). Nada daqui entra no jogo: os contadores são
// injetados na hora de servir os arquivos. Usada por medir-vale.mjs e regressao-movimento.mjs.
import http from 'node:http';
import { readFile, appendFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/json' };
// contadores de consultas ao terreno e à colisão (só com contar: true)
const CONTAR = {
  'js/terreno.js': [['export function altura(x, z) {', 'export function altura(x, z) { globalThis.__n.altura++; return altura__(x, z); }\nfunction altura__(x, z) {'],
    ['function calcularAltura(x, z) {', 'function calcularAltura(x, z) { globalThis.__n.alturaCalc++;', true]],
  'js/colisao.js': [['function empurrar(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0) {', 'function empurrar(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0) { globalThis.__n.empurrar++;'],
    ['function bate(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0) {', 'function bate(x, z, raio, yPe, degrau = 0.3, altura = 0.6, rMin = 0) { globalThis.__n.bate++;', true],
    ['function apoio(x, z, yPe, raio = 0, degrau = 0.3) {', 'function apoio(x, z, yPe, raio = 0, degrau = 0.3) { globalThis.__n.apoio++;']],
  'js/agua.js': [['ag.passo = (dt) => {', 'ag.passo = (dt) => { globalThis.__n.passoAgua++;']],
};
export async function servir(raiz, contar = false, cru = false) {
  const s = http.createServer(async (req, res) => {
    const rel = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^\/+/, '') || 'index.html';
    try {
      let b = await readFile(join(raiz, rel));
      // o three sorteia um id por malha e o som sorteia notas pelo áudio real: com sorteio próprio, não mexem no acaso do jogo
      if (/three\.(core|module)\.js$|js\/som\.js$/.test(rel)) b = Buffer.from(b.toString().replaceAll('Math.random()', '(globalThis.__sorteioFora ?? Math.random)()'));
      if (rel === 'js/main.js' && !cru) b = Buffer.from(b.toString() + '\nwindow.__ag = ag; window.__motor = { camera, renderer, cenaAtual, bosque, casa, moradores, reais, mostrarPasse, mostrarNuvem, podeEntrar, ...(typeof mostrarParceria === "undefined" ? {} : { parceria: () => parceria, amigo: () => amigo, amigoTela, mostrarParceria, abrirMenu, doc: dadosDoSave, passe, irBosque, irPantano, entrarNaSerra, aplicarMundo, salvar, ganharMoedas, cantar, sapo: () => sapo, casas: () => CASAS, ao: (x, z) => sapo.colocar(x, z) }), menu: typeof telaInicio === "undefined" ? null : telaInicio, dica: typeof dicaTela === "undefined" ? null : () => dicaTela(proximoAlvo(), 0.1), acoes: () => acoesDoLugar(), entregar, entregarBosque }; window.__pronto = true;\n');   // o módulo montou tudo
      if (contar && CONTAR[rel]) { let t = b.toString(); for (const [a, n, opcional] of CONTAR[rel]) { if (!t.includes(a) && !opcional) throw new Error(`contador: trecho não achado em ${rel}`); t = t.replace(a, n); } b = Buffer.from(t); }
      res.writeHead(200, { 'content-type': TIPOS[extname(rel)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b);
    } catch (e) { if (e.code !== 'ENOENT') console.error(e.message); res.writeHead(404); res.end(); }
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}/`, fechar: () => s.close() };
}

// roda antes do jogo: acaso com semente, contagem do WebGL e (relógio: 'virtual') tempo que só anda quando o teste manda
function preparo({ virtual, salvo, desenhar, opcoes }) {
  for (const k of ['correio-do-brejo-v3', 'correio-do-brejo-v3-reserva']) localStorage.removeItem(k);   // o save do teste entra pelo formato antigo
  localStorage.setItem('correio-do-brejo-v2', JSON.stringify(salvo)); localStorage.setItem('correio-menu-faixa', '0');
  if (opcoes) localStorage.setItem('correio-do-brejo-opcoes', JSON.stringify(opcoes));   // qualidade fixa: a bancada não tem placa de vídeo e cairia no BÁSICO
  let s = 12345; const semear = (v) => { s = v >>> 0; }; window.__semear = semear;
  let s3 = 1; window.__sorteioFora = () => { s3 = (s3 * 16807) % 2147483647; return s3 / 2147483647; };
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__n = { altura: 0, alturaCalc: 0, empurrar: 0, bate: 0, apoio: 0, passoAgua: 0 };
  window.__gl = { des: 0, tri: 0, desM: 0, triM: 0, envio: 0 };
  const P = WebGL2RenderingContext.prototype, fb = new WeakMap();
  const o = {}; for (const k of ['bindFramebuffer', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'bufferSubData', 'bufferData']) o[k] = P[k];
  P.bindFramebuffer = function (t, f) { fb.set(this, f); return o.bindFramebuffer.call(this, t, f); };
  const conta = (gl, modo, n, i) => { if (window.__pular) return true; const t = modo === 4 ? (n / 3) * i : 0; if (fb.get(gl)) { __gl.desM++; __gl.triM += t; } else { __gl.des++; __gl.tri += t; } };
  P.drawArrays = function (m, a, n) { if (conta(this, m, n, 1)) return; return o.drawArrays.call(this, m, a, n); };
  P.drawElements = function (m, n, t, f) { if (conta(this, m, n, 1)) return; return o.drawElements.call(this, m, n, t, f); };
  P.drawArraysInstanced = function (m, a, n, i) { if (conta(this, m, n, i)) return; return o.drawArraysInstanced.call(this, m, a, n, i); };
  P.drawElementsInstanced = function (m, n, t, f, i) { if (conta(this, m, n, i)) return; return o.drawElementsInstanced.call(this, m, n, t, f, i); };
  { const g0 = P.getExtension; P.getExtension = function (n) {   // muitos trechos numa chamada só: conta 1 desenho e a soma dos triângulos
    const x = g0.call(this, n); if (n !== 'WEBGL_multi_draw' || !x || x.__c) return x; const gl = this, f = x.multiDrawArraysWEBGL; x.__c = true;
    x.multiDrawArraysWEBGL = function (m, s, so, c, co, k) { let v = 0; for (let i = 0; i < k; i++) v += c[co + i]; __gl.trechos = (__gl.trechos ?? 0) + k; if (conta(gl, m, v, 1) || (!desenhar && !window.__desenhar)) return; return f.call(x, m, s, so, c, co, k); }; return x; }; }
  P.bufferSubData = function (...a) { __gl.envio += a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2]?.byteLength ?? 0; return o.bufferSubData.apply(this, a); };
  if (!desenhar) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = P[k]; P[k] = function (...a) { if (window.__desenhar) o.apply(this, a); }; }   // __desenhar = true liga só na hora da foto
  if (!virtual) return;
  let agora = 1000, fila = [], id = 1, tempos = [];
  performance.now = () => agora;
  Element.prototype.requestFullscreen = async () => {};
  for (const ev of ['blur', 'resize', 'orientationchange']) window.addEventListener(ev, (e) => e.stopImmediatePropagation(), true);
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => agora / 1000 });   // o som sorteia notas pelo relógio do áudio
  window.requestAnimationFrame = (f) => { fila.push(f); return id++; };
  const st = window.setTimeout.bind(window);
  window.setTimeout = (f, ms = 0, ...a) => { if (!window.__virtual) return st(f, ms, ...a); tempos.push({ t: agora + ms, f, a, id: ++id }); return id; };
  window.setInterval = () => 0;
  /** anda n quadros de 1/60 s, chamando cada(i) depois de cada um */
  window.__quadros = (n, cada, ms = 1000 / 60) => { for (let i = 0; i < n; i++) { agora += ms; const v = tempos.filter((q) => q.t <= agora); tempos = tempos.filter((q) => q.t > agora); v.forEach((q) => q.f(...q.a)); const f = fila; fila = []; f.forEach((g) => g(agora)); cada?.(i); } };
}

export const SALVO = { fase: 'cartas', tutFeito: 2, vistos: { vale: true, casaDica: true, rolou: true, casa: true }, dia: 1, chapeus: ['quepe'], chapeu: 'quepe', fome: 100, vida: 3, moedas: 0 };
/** abre o jogo já dentro do vale, sem falas na tela */
export async function abrir(raiz, { virtual = false, contar = false, desenhar = true, tela = { width: 844, height: 390 }, dpr = 3, args = [], salvo = {}, busca = '', menu = false, toque = false, idioma = 'pt-BR', opcoes = { grafico: 1, graficoAuto: false }, antes = null } = {}) {
  const srv = await servir(raiz, contar);
  const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', ...args] });
  const ctx = await nav.newContext({ viewport: tela, deviceScaleFactor: dpr, locale: idioma, ...(toque ? { hasTouch: true, isMobile: true } : null) });
  const p = await ctx.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/404|fullscreen/i.test(m.text())) erros.push(m.text()); });
  // tela de celular sem o toque ligado: para o jogo continua sendo um celular (com joystick e botões). Só as telas grandes são computador
  if (!toque && tela.width < 1000) await p.addInitScript(() => { const m = window.matchMedia.bind(window); window.matchMedia = (q) => m(q === '(pointer: fine)' ? 'not all' : q); });
  if (antes) await p.addInitScript(antes);
  await p.addInitScript(preparo, { virtual, salvo: { ...SALVO, ...salvo }, desenhar, opcoes });
  await p.goto(srv.url + '?debug=1' + busca);
  await Promise.race([p.waitForFunction(() => window.__pronto, null, { timeout: 150000, polling: 200 }), new Promise((_, nao) => p.on('pageerror', (e) => nao(e)))]).catch((e) => { console.error('a página não abriu:', erros.join(' | ')); throw e; });
  await p.evaluate(([v, menu]) => { window.__semear(777); if (v) { window.__virtual = true; __quadros(3); } if (menu) return; __jogo.entrar(); __jogo.est.falas = []; if (v) __quadros(5); }, [virtual, menu]);
  if (virtual) await p.waitForTimeout(700);   // sons e promessas do começo terminam antes do teste
  const fechar = async () => { if (process.env.MEDIR_VIGIA) await p.evaluate(() => window.__vigia && { max: __vigia.max, casos: __vigia.casos ?? [] }).then((m) => m && appendFile(process.env.MEDIR_VIGIA, JSON.stringify({ de: process.argv.slice(1).join(' ').split('/').pop(), ...m }) + '\n'), () => {}); await nav.close(); srv.fechar(); };
  return { p, erros, fechar, nav };
}
