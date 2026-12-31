// Puxar a barra de notificações do celular não pode virar pedido de tela cheia, nem refazer a tela a cada vaivém, nem girar a câmera.
//   node tools/sapo/testar-barra.mjs [pasta do jogo]
import { servir } from './bancada.mjs'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [raiz = 'sapo'] = process.argv.slice(2); let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };
const s = await servir(raiz), nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const c = await nav.newContext({ locale: 'pt-BR', viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.message));
await p.addInitScript(() => { window.__pediu = 0; let el = null; Object.defineProperty(Document.prototype, 'fullscreenElement', { get: () => el }); Element.prototype.requestFullscreen = async function () { window.__pediu++; el = this; document.dispatchEvent(new Event('fullscreenchange')); }; window.__sair = () => { el = null; document.dispatchEvent(new Event('fullscreenchange')); }; ScreenOrientation.prototype.lock = async () => {};
  localStorage.setItem('correio-do-brejo-opcoes', JSON.stringify({ grafico: 0, graficoAuto: false })); localStorage.setItem('correio-do-brejo-v2', JSON.stringify({ fase: 'fim', tutFeito: 2, final: true, vistos: { casaDica: true, dicaSelo: true, vale: true } })); });
await p.goto(s.url + '?debug=1'); await p.waitForFunction(() => window.__pronto && !document.getElementById('carregando'), null, { timeout: 60000 });
await p.evaluate(() => { __jogo.entrar(); __jogo.est.falas = []; }); await p.waitForTimeout(500);
const cdp = await c.newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y, id: 1 }] });
const puxa = async (fim = 'touchEnd') => { await t('touchStart', 420, 3); for (let y = 20; y < 260; y += 30) { await t('touchMove', 420, y); await p.waitForTimeout(12); } await t(fim, 420, 260); await p.waitForTimeout(120); }, toque = async () => { await t('touchStart', 520, 180); await p.waitForTimeout(40); await t('touchEnd', 520, 180); await p.waitForTimeout(150); }, N = () => p.evaluate(() => window.__pediu);
await toque(); ok('um toque no meio pede a tela cheia (uma vez)', await N() === 1, await N());
let n = await N(); await p.evaluate(() => { window.__sair(); window.__giro = 0; const c = __jogo.controle; let g = c.giro; Object.defineProperty(c, 'giro', { get: () => g, set: (v) => { if (v) window.__giro++; g = v; } }); });
await puxa(); await puxa('touchCancel'); await puxa(); ok('puxar a barra três vezes não pede tela cheia', await N() === n, await N());
ok('puxar a barra não gira a câmera', await p.evaluate(() => window.__giro === 0), await p.evaluate(() => window.__giro));
await toque(); ok('logo depois da barra o jogo não disputa a tela', await N() === n, await N());
await p.evaluate(() => { window.__fez = 0; const T = __jogo.tela, a = T.aoMudar; T.aoMudar = (...q) => { window.__fez++; a(...q); }; });
for (let k = 0; k < 4; k++) { await p.setViewportSize({ width: 844, height: 362 }); await p.waitForTimeout(120); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(120); }
ok('a barra indo e vindo não refaz a tela', await p.evaluate(() => window.__fez) === 0, await p.evaluate(() => window.__fez));
await p.setViewportSize({ width: 844, height: 362 }); await p.waitForTimeout(1400); ok('com a barra ainda descida o jogo não se refaz: só encaixa inteiro na tela', await p.evaluate(() => { const q = document.querySelector('#interface').getBoundingClientRect(); return window.__fez === 0 && q.bottom <= 364 && __jogo.tela.encolhida; }), await p.evaluate(() => window.__fez));
await p.evaluate(() => { document.hasFocus = () => true; }); await p.waitForTimeout(4200); ok('ficou menor de vez (5 s com o jogo à vista): a tela se ajusta', await p.evaluate(() => { const q = document.querySelector('#interface').getBoundingClientRect(); return window.__fez === 1 && q.bottom <= 364; }), await p.evaluate(() => window.__fez));
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); ok('girou o celular: ajusta na hora', await p.evaluate(() => __jogo.tela.girada && __jogo.tela.larg > __jogo.tela.alt)); await p.setViewportSize({ width: 844, height: 390 });
await p.waitForTimeout(6300); await toque(); ok('passado o tempo, um toque volta para a tela cheia', await N() === n + 1, await N()); ok('sem erros', !erros.length, erros);
await nav.close(); s.fechar(); console.log(ruim ? `${ruim} FALHAS` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
