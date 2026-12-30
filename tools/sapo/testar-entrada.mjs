// Porta de entrada no celular (js/entrada.js), no site de produção com a CSP: npm run build && node tools/sapo/testar-entrada.mjs dist [pasta-fotos]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dist, fotos] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary' };
const csp = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value.replace('upgrade-insecure-requests', '');
const s = http.createServer(async (q, r) => { let f = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (f.endsWith('/')) f += 'index.html'; try { const b = await readFile(join(dist, f)); r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'content-security-policy': csp }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const U = `http://127.0.0.1:${s.address().port}`;
const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, x); };
const abrir = async (tela, toque, url = '/') => { const c = await nav.newContext({ viewport: tela, hasTouch: toque, isMobile: toque, deviceScaleFactor: 2, locale: 'pt-BR' }); await c.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })); const p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|404/.test(m.text())) erros.push(m.text()); }); await p.goto(U + url); return { c, p, erros }; };
for (const tela of [{ width: 360, height: 800 }, { width: 412, height: 915 }]) {
  const { c, p, erros } = await abrir(tela, true); await p.waitForTimeout(1500);
  const n = `${tela.width}x${tela.height}`, est = await p.evaluate(() => ({ classe: document.documentElement.classList.contains('entrada'), botao: !!document.querySelector('#jogar')?.offsetHeight, jogo: getComputedStyle(document.querySelector('#game-container')).visibility, canvas3d: !!window.__jogo, carregando: document.querySelector('#carregando')?.getAttribute('aria-valuenow') }));
  ok(`${n}: o site aparece primeiro, com JOGAR AGORA`, est.classe && est.botao && est.jogo === 'hidden', est);
  if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-site.png` });
  await p.evaluate(() => document.querySelector('#sobre').scrollTo(0, 1200)); await p.waitForTimeout(200); if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-rolando.png` });
  ok(`${n}: o botão continua à vista rolando a página`, await p.locator('#jogar').isVisible());
  await p.locator('#jogar').tap(); const abriu = await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 120000 }).then(() => true, () => false); await p.waitForTimeout(800);
  ok(`${n}: o toque em JOGAR AGORA abre o jogo`, abriu && !(await p.evaluate(() => document.documentElement.classList.contains('entrada'))));
  if (fotos) await p.screenshot({ path: `${fotos}/celular-${n}-jogo.png` });
  await p.reload(); await p.waitForTimeout(1500); ok(`${n}: recarregar a página (o jogo faz isso às vezes) volta direto ao jogo`, !(await p.evaluate(() => document.documentElement.classList.contains('entrada'))));
  ok(`${n}: sem erros`, !erros.length, erros.slice(0, 3).join(' | ')); await c.close();
}
{ const { c, p } = await abrir({ width: 412, height: 915 }, true, '/#jogar'); await p.waitForTimeout(1200); ok('celular vindo de "Jogar agora" do site (/#jogar): direto no jogo, endereço limpo', !(await p.evaluate(() => document.documentElement.classList.contains('entrada'))) && !p.url().includes('#')); await c.close(); }
{ const { c, p } = await abrir({ width: 412, height: 915 }, true, '/?session_id=cs_test_x'); await p.waitForTimeout(1200); ok('celular voltando do pagamento: direto no jogo', !(await p.evaluate(() => document.documentElement.classList.contains('entrada')))); await c.close(); }
{ const { c, p } = await abrir({ width: 1280, height: 720 }, false); await p.waitForTimeout(1200); ok('computador: abre direto no jogo, como antes', !(await p.evaluate(() => document.documentElement.classList.contains('entrada') || !!window.__entrada))); await c.close(); }
{ const c = await nav.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }); const p = await c.newPage(); await p.goto(U + '/sobre.html'); const l = await p.$$eval('a.botao-jogar', (a) => a.map((x) => x.getAttribute('href'))); ok('páginas do site: "Jogar agora" leva a /#jogar', l.length && l.every((h) => h === '/#jogar'), l.join()); await c.close(); }
await nav.close(); s.close(); console.log(ruim ? `${ruim} falha(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
