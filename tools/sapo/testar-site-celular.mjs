// Site no celular em pé (site/paginas.mjs + site.css): cabe em todo tamanho comum, sem corte nem rolagem para o lado, com as 6 categorias à vista e
// letra boa de ler. Também confere o celular deitado no navegador e o app instalado aberto por link (fica em pé). npm run build && node tools/sapo/testar-site-celular.mjs dist [pasta-fotos]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dist, fotos] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/json', '.txt': 'text/plain' };
const csp = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value.replace('upgrade-insecure-requests', '');
const s = http.createServer(async (q, r) => { let f = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (f.endsWith('/')) f += 'index.html'; try { const b = await readFile(join(dist, f)); r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'content-security-policy': csp }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const U = `http://127.0.0.1:${s.address().port}`;
const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, v ? '' : JSON.stringify(x)); };
const PAGINAS = ['sobre', 'historia', 'personagens', 'guia', 'novidades', 'contato', 'suporte', 'termos', 'privacidade'];
const medir = (p) => p.evaluate(() => {
  const W = innerWidth, larg = document.documentElement.scrollWidth, fora = [];
  for (const e of document.querySelectorAll('header.topo *, main *, footer *')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1) && !e.closest('.cenario') && getComputedStyle(e).position !== 'absolute') fora.push(`${e.tagName}.${e.className} ${Math.round(r.left)}..${Math.round(r.right)}`); }
  const itens = [...document.querySelectorAll('header.topo .menu a')], menu = itens.filter((a) => { const r = a.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= innerHeight; }).length;
  const txt = [...document.querySelectorAll('main p:not(.selo)')].map((p) => parseFloat(getComputedStyle(p).fontSize)), h1 = document.querySelector('main h1')?.getBoundingClientRect();
  const corta = [...document.querySelectorAll('header.topo .menu a, header.topo .botao-jogar, main h1')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim());
  return { larg, W, fora: fora.slice(0, 4), menu, itens: itens.length, letra: Math.min(...txt), h1: h1 && Math.round(h1.right), corta };
});
const TELAS = [[360, 640], [360, 800], [390, 844], [412, 915], [430, 932]];
for (const [w, h] of TELAS) {
  const c = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'pt-BR' }); const p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(e.message));
  for (const k of PAGINAS) {
    await p.goto(`${U}/${k}.html`); await p.waitForTimeout(150); const m = await medir(p), n = `${w}x${h} ${k}`;
    ok(`${n}: sem rolar para o lado e nada cortado`, m.larg <= m.W && !m.fora.length && !m.corta.length, m);
    ok(`${n}: as ${m.itens} categorias do menu à vista no topo, letra do texto ${m.letra}px`, m.menu === m.itens && m.itens >= 6 && m.letra >= 15, m);
    if (fotos && k === 'sobre') await p.screenshot({ path: `${fotos}/site-${w}x${h}.png` });
    if (fotos && k === 'guia' && w === 360 && h === 640) await p.screenshot({ path: `${fotos}/guia-360x640.png` });
  }
  ok(`${w}x${h}: sem erros`, !erros.length, erros); await c.close();
}
// celular deitado no navegador (a pessoa virou o celular): continua lendo bem, sem corte, menu numa faixa só
for (const [w, h] of [[800, 360], [932, 430]]) {
  const c = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'pt-BR' }); const p = await c.newPage();
  await p.goto(`${U}/sobre.html`); await p.waitForTimeout(150); const m = await medir(p), topo = await p.evaluate(() => Math.round(document.querySelector('header.topo').getBoundingClientRect().height));
  ok(`deitado ${w}x${h}: sem corte, menu inteiro à vista e o topo ocupa no máximo 40% da altura (${topo}px)`, m.larg <= m.W && !m.fora.length && !m.corta.length && m.menu === m.itens && topo <= h * 0.4, { ...m, topo });
  if (fotos) await p.screenshot({ path: `${fotos}/site-deitado-${w}x${h}.png` }); await c.close();
}
// app instalado: as páginas do site pedem a tela em pé; no navegador não pedem nada
for (const app of [true, false]) {
  const c = await nav.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });
  await c.addInitScript((app) => { window.__travas = []; const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode/.test(q) ? { matches: app, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); try { Object.defineProperty(screen.orientation, 'lock', { value: (o) => { window.__travas.push(o); return Promise.resolve(); } }); } catch (e) {} }, app);
  const p = await c.newPage(); await p.goto(`${U}/guia.html`); await p.waitForTimeout(200); const t = await p.evaluate(() => window.__travas);
  ok(app ? 'app instalado aberto por link: o site pede a tela em pé' : 'navegador: o site não trava a tela nem pede tela cheia', app ? t.join() === 'portrait-primary' : !t.length, t); await c.close();
}
{ const m = JSON.parse(await readFile(join(dist, 'manifest.webmanifest'), 'utf8')); ok('manifest: o app continua em tela cheia e deitado, e o ícone abre o jogo (./#jogar)', m.display === 'fullscreen' && m.orientation === 'landscape' && m.start_url === './#jogar' && m.id === './', m); }
await nav.close(); s.close(); console.log(ruim ? `${ruim} falha(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
