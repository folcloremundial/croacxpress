// Capítulos sob demanda: monta o jogo separado por capítulo, igual ao do site (só que com a sonda __jogo), e confere o passeio por todos os mapas,
// a rede que falha e volta, a falta de internet, a memória que sai e volta igual, e a versão nova publicada no meio do jogo.
//   node tools/sapo/testar-demanda.mjs [parte: passeio | rede | tronco | memoria; vazio = tudo]
import http from 'node:http';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { construirComPartes } from '../../sapo/construir-partes.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), AQUI = dirname(fileURLToPath(import.meta.url)), SAPO = join(AQUI, '../../sapo'), QUAL = process.argv[2] ?? '';
const js = await mkdtemp(join(tmpdir(), 'croac-')), sonda = { name: 'sonda', setup(b) { b.onLoad({ filter: /[\\/]js[\\/]main\.js$/ }, async ({ path }) => { const t = await readFile(path, 'utf8'), re = /^const depurar = .*;/m; if (!re.test(t)) throw new Error('não achei a chave depurar'); return { contents: t.replace(re, 'const depurar = true;'), loader: 'js' }; }); } };
const { nomes } = await construirComPartes({ raiz: SAPO, destino: js, op: { plugins: [sonda], define: { __PRODUCAO__: 'true', __ADSENSE__: '{"client":"","slot":""}', __VENDEDOR__: '""', __CHAVE_PASSE__: 'null' }, minify: true, target: 'es2022', charset: 'utf8', logLevel: 'error', entryPoints: [join(SAPO, 'js/main.js')], outfile: join(js, 'main.js'), bundle: true, format: 'esm', alias: { three: join(SAPO, 'vendor/three/build/three.module.js'), 'three/addons': join(SAPO, 'vendor/three/examples/jsm') } } });
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' }, rede = { falhas: 0, fora: false, sumiu: false, nega: null, pedidos: [] };
const s = http.createServer(async (q, r) => {
  const rel = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, '') || 'index.html', parte = rel.startsWith('js/partes/');
  if (parte) { rede.pedidos.push(rel); if (rede.fora || rede.nega?.test(rel)) { q.socket.destroy(); return; } if (rede.falhas > 0) { rede.falhas--; r.writeHead(403); r.end(); return; } }
  try { if (parte && rede.sumiu) throw 0; const b = await readFile(parte || rel === 'js/main.js' ? join(js, rel.slice(3)) : join(SAPO, rel)); r.writeHead(200, { 'content-type': TIPOS[extname(rel)] ?? 'application/octet-stream', 'cache-control': parte ? 'public, max-age=31536000, immutable' : 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end(); }
}); await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${s.address().port}/`;
const nav = await chromium.launch(), ruins = [], confere = (ok, nome, extra = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, extra); if (!ok) ruins.push(nome); };
async function abrir(save, viewport = { width: 844, height: 390 }) {
  const cx = await nav.newContext({ viewport }), p = await cx.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.stack.slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text()) || /foi pedido antes/.test(m.text())) erros.push(m.text().slice(0, 300)); });
  const dados = await readFile(join(AQUI, 'saves-antigos', `${save}.json`), 'utf8'); await p.addInitScript((d) => { if (sessionStorage.jaPos) return; sessionStorage.jaPos = 1; localStorage.setItem('correio-do-brejo-v2', d); localStorage.setItem('correio-do-brejo-opcoes', JSON.stringify({ grafico: 1, graficoAuto: false })); }, dados);
  await p.goto(url + '?debug=1&demanda=1'); await p.waitForFunction(() => window.__jogo?.cap4 && !document.getElementById('carregando'), null, { timeout: 60000 }); await p.evaluate(() => { __jogo.entrar(); __jogo.est.falas.length = 0; });
  const zona = (z, ms = 60000) => p.waitForFunction((z) => __jogo.est.zona === z && !__jogo.est.trans && !__jogo.est.montando, z, { timeout: ms }), quieto = () => p.evaluate(() => { __jogo.est.falas.length = 0; });
  return { p, erros, zona, quieto, fechar: () => cx.close() };
}
const partes = {
  async passeio() {
    const { p, erros, zona, quieto, fechar } = await abrir('11-lago-coroado'), vai = async (nome, f, z) => { await quieto(); const t = Date.now(); await p.evaluate(f); await zona(z); await p.waitForTimeout(700); confere(true, `${nome}`, `${Date.now() - t - 700} ms`); };
    await vai('Vale > Bosque', () => __jogo.irBosque(), 'bosque'); await vai('Bosque > Vale', () => __jogo.irVale(), 'vale');
    await vai('Vale > Pântano', () => __jogo.montar('pantano').then(() => __jogo.entrarPelaHistoria()), 'pantano'); await p.evaluate(() => __jogo.coaxar()); await vai('Pântano > Bosque', () => __jogo.voltarAoBosque(), 'bosque');
    await p.waitForTimeout(2600); confere(await p.evaluate(() => __jogo.DESPENSA.pantano.soltos) > 5e6, 'o Pântano saiu da memória', `${(await p.evaluate(() => __jogo.DESPENSA.pantano.soltos) / 1048576).toFixed(1)} MB`);
    await vai('Bosque > Serra', () => __jogo.subirSerra(), 'serra'); await vai('Serra > Ninho', () => __jogo.irAoNinho(), 'ninho'); await vai('Ninho > Lago', () => __jogo.irAoLago(), 'lago');
    await p.waitForTimeout(2200); confere(await p.evaluate(() => __jogo.DESPENSA.ninho.soltos) > 3e6, 'o Ninho saiu da memória', `${(await p.evaluate(() => __jogo.DESPENSA.ninho.soltos) / 1048576).toFixed(1)} MB`);
    await vai('Lago > Ninho', () => __jogo.voltarAoNinho(), 'ninho'); confere(erros.length === 0, 'sem erro no passeio', erros.slice(0, 3).join(' | ')); await fechar();
  },
  async tronco() {
    // descendo o riacho sem internet: o Pântano não vem, e ele volta para a margem do Bosque (nega: o jogo adianta o próximo mapa em 6 a 9 s; aqui ele nunca chega)
    rede.nega = /pantano/; const m = await abrir('07-pantano-meio'); await m.p.evaluate(() => { __jogo.est.fullGameUnlocked ||= true; return __jogo.irBosque(); }); await m.zona('bosque'); rede.fora = true; await m.p.evaluate(() => { const T = __jogo.bosque.riacho.tronco, s = __jogo.sapo; __jogo.est.falas.length = 0; s.colocar(T.m.position.x, T.m.position.z, T.m.position.y + 1); }); await m.p.waitForFunction(() => /SEM INTERNET/.test(JSON.stringify(__jogo.est.aviso ?? '')), null, { timeout: 40000 }); await m.zona('bosque'); await m.p.waitForTimeout(800);
    confere(await m.p.evaluate(() => { const b = __jogo.bosque.riacho.margem; return !__jogo.cap3.viajando() && Math.hypot(b.x - __jogo.sapo.x, b.z - __jogo.sapo.z) < 1.5; }), 'o tronco sem internet devolve o carteiro à margem'); rede.fora = false; rede.nega = null; confere(!m.erros.length, 'sem erro no tronco', m.erros.join(' | ').slice(0, 300)); await m.fechar();
  },
  async rede() {
    const { p, erros, zona, quieto, fechar } = await abrir('06-bosque-fim'); rede.falhas = 2; rede.pedidos.length = 0; await p.evaluate(() => __jogo.irBosque()); await zona('bosque'); confere(rede.pedidos.length >= 3, 'o arquivo falhou duas vezes e o Bosque abriu', `${rede.pedidos.length} pedidos`); await p.evaluate(() => __jogo.irVale()); await zona('vale'); await fechar();
    const b = await abrir('06-bosque-fim'); rede.fora = true; const antes = await b.p.evaluate(() => { __jogo.salvar(); return JSON.stringify(__jogo.lerSalvo().bosque); }); await b.p.evaluate(() => __jogo.irBosque()); await b.p.waitForFunction(() => /SEM INTERNET/.test(JSON.stringify(__jogo.est.aviso ?? '')), null, { timeout: 40000 }); await b.zona('vale');
    confere(await b.p.evaluate(() => { __jogo.salvar(); return JSON.stringify(__jogo.lerSalvo().bosque); }) === antes, 'sem internet: avisa, fica no Vale e o progresso continua igual'); const x = await b.p.evaluate(async () => { const a = __jogo.sapo.x; for (let i = 0; i < 40; i++) { await new Promise((r) => requestAnimationFrame(r)); } return !__jogo.est.trans && !__jogo.est.montando; }); confere(x, 'e o jogo continua andando');
    rede.fora = false; await b.p.evaluate(() => __jogo.irBosque()); await b.zona('bosque'); confere(true, 'a internet voltou e o Bosque abriu'); await b.fechar();
    const c = await abrir('06-bosque-fim'); rede.sumiu = true; let nova = false; c.p.on('framenavigated', () => { nova = true; }); await c.p.evaluate(() => __jogo.irBosque()); for (let i = 0; i < 60 && !nova; i++) await c.p.waitForTimeout(250); confere(nova, 'versão nova publicada no meio do jogo: salva e recarrega'); rede.sumiu = false; await c.fechar(); confere([...erros, ...b.erros].length === 0, 'sem erro na rede ruim', [...erros, ...b.erros].slice(0, 2).join(' | '));
  },
  async memoria() {
    // o que sai da memória volta igual, em todos os mapas, com os outros visitados no meio
    const { p, erros, zona, quieto, fechar } = await abrir('11-lago-coroado'), soma = () => p.evaluate(() => { const O = {}; for (const [z, c] of [['bosque', __jogo.bosque.cena], ['pantano', __jogo.pantano.cena]]) { const L = O[z] = {}; c.traverse((o) => { for (const [k, a] of [...Object.entries(o.geometry?.attributes ?? {}), ['index', o.geometry?.index], ['matriz', o.instanceMatrix]]) { const d = a?.isInterleavedBufferAttribute ? a.data : a; if (!d?.array) continue; const b = new Uint8Array(d.array.buffer, d.array.byteOffset, d.array.byteLength); let h = 0; for (let i = 0; i < b.length; i += 97) h = (h * 31 + b[i]) | 0; L[`${o.uuid} ${o.geometry?.uuid} ${k}`] = [b.length, h, d.version]; } }); } return O; });
    await p.evaluate(async () => { await __jogo.montar('bosque'); await __jogo.montar('pantano'); }); // uma visita antes: o Pântano junta as peças dos quartos abertos na primeira chegada
    const quietos = () => p.evaluate(async () => { for (const z of ['bosque', 'pantano']) await __jogo.montar(z); });
    await p.evaluate(() => __jogo.irBosque()); await zona('bosque'); await p.evaluate(() => __jogo.montar('pantano').then(() => __jogo.entrarPelaHistoria())); await zona('pantano'); await p.waitForTimeout(900); await p.evaluate(() => __jogo.voltarAoBosque()); await zona('bosque'); await quietos(); const a = await soma(); await p.evaluate(() => { __jogo.DESPENSA.pantano.foi = true; __jogo.DESPENSA.pantano.sair(0); });
    for (const [f, z] of [[() => __jogo.irVale(), 'vale'], [() => __jogo.montar('pantano').then(() => __jogo.entrarPelaHistoria()), 'pantano'], [() => __jogo.voltarAoBosque(), 'bosque'], [() => __jogo.subirSerra(), 'serra'], [() => __jogo.sairSerra('pantano'), 'pantano'], [() => __jogo.voltarAoBosque(), 'bosque'], [() => __jogo.irVale(), 'vale']]) { await quieto(); await p.evaluate(f); await zona(z); await p.waitForTimeout(2100); }
    confere(await p.evaluate(() => __jogo.DESPENSA.pantano.soltos + __jogo.DESPENSA.bosque.soltos) > 1e7, 'no Vale, Bosque e Pântano fora da memória', `${(await p.evaluate(() => __jogo.DESPENSA.pantano.soltos + __jogo.DESPENSA.bosque.soltos) / 1048576).toFixed(1)} MB`);
    await p.evaluate(async () => { await __jogo.montar('bosque'); await __jogo.montar('pantano'); }); const d = await soma(); for (const z of ['bosque', 'pantano']) { const L = Object.entries(a[z]), mal = L.filter(([k, [n, h, v]]) => { const q = d[z][k]; return q && (q[0] !== n || q[2] === v && q[1] !== h); }), foram = L.filter(([k]) => !d[z][k]); confere(!mal.length, `${z}: as malhas voltaram iguais`, `${L.length} conferidas, ${foram.length} trocadas pelo jogo ${JSON.stringify(mal.slice(0, 3))}`); } confere(!erros.length, 'sem erro na memória', erros.slice(0, 3).join(' | ')); await fechar();
  },
};
console.log('partes:', Object.keys(nomes).join(', '));
try { for (const [k, f] of Object.entries(partes)) if (!QUAL || QUAL === k) await f(); } catch (e) { ruins.push(e.message); console.log('FALHOU', e.stack.slice(0, 900)); }
await nav.close(); s.close(); await rm(js, { recursive: true, force: true }); console.log(ruins.length ? `FALHOU: ${ruins.length}` : 'OK'); process.exit(ruins.length ? 1 : 0);
