// Porta de entrada no celular (js/entrada.js), no site de produção com a CSP: npm run build && node tools/sapo/testar-entrada.mjs dist [pasta-fotos]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dist, fotos] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const csp = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value.replace('upgrade-insecure-requests', '');
const s = http.createServer(async (q, r) => { let f = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (f.endsWith('/')) f += 'index.html'; try { const b = await readFile(join(dist, f)); r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'content-security-policy': csp }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const U = `http://127.0.0.1:${s.address().port}`;
const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, x); };
const abrir = async (tela, toque, url = '/') => { const c = await nav.newContext({ viewport: tela, hasTouch: toque, isMobile: toque, deviceScaleFactor: 2, locale: 'pt-BR' }); await c.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })); const p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|404/.test(m.text())) erros.push(m.text()); }); await p.goto(U + url); return { c, p, erros }; };
// o site de verdade (site/paginas.mjs): fundo da noite (.cenario), topo com logo, menu e "Jogar agora", painéis do Sobre
const doSite = (p) => p.evaluate(() => ({ url: location.pathname, cenario: !!document.querySelector('.cenario'), topo: !!document.querySelector('header.topo .menu'), jogar: !!document.querySelector('header.topo a.botao-jogar')?.offsetHeight, folha: getComputedStyle(document.body).backgroundColor, telaCheia: !!document.fullscreenElement, jogo: !!document.querySelector('#game-container') }));
const ehSite = (e) => e.url === '/sobre.html' && e.cenario && e.topo && e.jogar && !e.jogo;
for (const tela of [{ width: 360, height: 800 }, { width: 412, height: 915 }]) {
  const { c, p, erros } = await abrir(tela, true); await p.waitForURL('**/sobre.html', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200);
  const n = `${tela.width}x${tela.height}`; let est = await doSite(p);
  ok(`${n}: o celular vai para o site de verdade (Sobre, com o fundo da noite e o topo com Jogar agora)`, ehSite(est), est);
  if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-site.png` });
  await p.locator('main').tap({ position: { x: 20, y: 20 } }); await p.mouse.wheel(0, 900); await p.waitForTimeout(400); est = await doSite(p);
  ok(`${n}: tocar e rolar o site não põe em tela cheia`, !est.telaCheia, est);
  if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-rolando.png` });
  await p.locator('header.topo a.botao-jogar').tap(); const abriu = await p.waitForFunction(() => location.pathname === '/' && !document.querySelector('#carregando'), null, { timeout: 120000 }).then(() => true, () => false); await p.waitForTimeout(800);
  ok(`${n}: o toque em Jogar agora abre o jogo, endereço limpo`, abriu && !p.url().includes('#'));
  if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-jogo.png` });
  await p.reload(); await p.waitForTimeout(1500); ok(`${n}: recarregar a página (o jogo faz isso às vezes) volta direto ao jogo`, new URL(p.url()).pathname === '/');
  ok(`${n}: sem erros`, !erros.length, erros.slice(0, 3).join(' | ')); await c.close();
}
{ const { c, p } = await abrir({ width: 412, height: 915 }, true, '/#jogar'); await p.waitForTimeout(1200); ok('celular vindo de "Jogar agora" do site (/#jogar): direto no jogo, endereço limpo', new URL(p.url()).pathname === '/' && !p.url().includes('#')); await c.close(); }
{ const { c, p } = await abrir({ width: 412, height: 915 }, true, '/?session_id=cs_test_x'); await p.waitForTimeout(1200); ok('celular voltando do pagamento: direto no jogo', new URL(p.url()).pathname === '/'); await c.close(); }
{ const { c, p } = await abrir({ width: 1280, height: 720 }, false); await p.waitForTimeout(1200); ok('computador: abre direto no jogo, como antes', !(await p.evaluate(() => document.documentElement.classList.contains('entrada') || !!window.__entrada))); await c.close(); }
{ const c = await nav.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }); const p = await c.newPage(); await p.goto(U + '/sobre.html'); const l = await p.$$eval('a.botao-jogar', (a) => a.map((x) => x.getAttribute('href'))); ok('páginas do site: "Jogar agora" leva a /#jogar', l.length && l.every((h) => h === '/#jogar'), l.join()); await c.close(); }
// app instalado no Android (display-mode standalone): o ícone abre o start_url do manifest; um link da busca do Google abre o endereço puro
const comoApp = async (tela, url) => { const c = await nav.newContext({ viewport: tela, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'pt-BR' }); await c.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode:\s*fullscreen/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q)); }); const p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|404/.test(m.text())) erros.push(m.text()); }); await p.goto(U + url); await p.waitForTimeout(1500); return { c, p, erros }; };   // o Chromium de teste não imita display-mode: o matchMedia responde como o app instalado
{ const m = JSON.parse(await readFile(join(dist, 'manifest.webmanifest'), 'utf8')); ok('manifest: o ícone abre ./#jogar, o app continua o mesmo (id ./) e não força tela cheia nem tela deitada', m.start_url === './#jogar' && m.id === './' && m.display === 'standalone' && !m.display_override && m.orientation === 'any', JSON.stringify([m.start_url, m.id, m.display, m.display_override, m.orientation]));
  for (const tela of [{ width: 360, height: 800 }, { width: 412, height: 915 }]) { const n = `${tela.width}x${tela.height}`;
    { const { c, p, erros } = await comoApp(tela, '/'); await p.waitForURL('**/sobre.html', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(800); const est = await doSite(p);
      ok(`app instalado ${n}, aberto por um link (busca do Google): mostra o site de verdade`, ehSite(est), est); if (fotos) await p.screenshot({ path: `${fotos}/app-link-${n}.png` });
      ok(`app instalado ${n}, aberto por um link: sem erros`, !erros.length, erros.slice(0, 3).join(' | ')); await c.close(); }
    { const { c, p } = await comoApp(tela, '/#jogar'); ok(`app instalado ${n}, aberto pelo ícone (./#jogar): direto no jogo, endereço limpo`, new URL(p.url()).pathname === '/' && !p.url().includes('#')); await c.close(); } } }
await nav.close(); s.close(); console.log(ruim ? `${ruim} falha(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
