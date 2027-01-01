// O site inteiro (site/paginas.mjs, wiki.mjs, site.css): nada cortado nem rolando para o lado, letra de ler, menu com todas as categorias sempre à mão,
// links que existem, dados da wiki iguais aos do jogo, e o site que nunca pede tela cheia nem trava a tela no navegador.
//   npm run build && node tools/sapo/testar-site.mjs dist [pasta-fotos]
import http from 'node:http'; import { readFile, readdir } from 'node:fs/promises'; import { join, extname } from 'node:path'; import { createRequire } from 'node:module';
import * as W from '../../site/wiki.mjs'; import { GRUPOS } from '../../site/paginas.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dist = 'dist', fotos] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/json', '.txt': 'text/plain' };
const csp = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8')).headers[0].headers.find((h) => h.key === 'Content-Security-Policy').value.replace('upgrade-insecure-requests', '');
const s = http.createServer(async (q, r) => { let f = decodeURIComponent(q.url.split('?')[0].split('#')[0]); if (f.endsWith('/')) f += 'index.html'; try { const b = await readFile(join(dist, f)); r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream', 'content-security-policy': csp }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); const U = `http://127.0.0.1:${s.address().port}`;
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, v ? '' : JSON.stringify(x)); };
const TODAS = GRUPOS.flatMap(([, l]) => l.map(([k]) => k)), PAGINAS = (await readdir(dist)).filter((f) => f.endsWith('.html') && !['index.html', 'mudanca.html'].includes(f)).map((f) => f.slice(0, -5));

// ── sem navegador: links, imagens e dados
{ const faltam = [], semAlt = [], scripts = []; for (const k of PAGINAS) { const h = await readFile(join(dist, `${k}.html`), 'utf8');
    for (const [, l] of h.matchAll(/(?:href|src)="([^"]+)"/g)) { if (/^(mailto|https?):/.test(l) || l.startsWith('/#')) continue; const [arq, alvo] = l.split('#'); const t = arq ? await readFile(join(dist, arq), arq.endsWith('.html') ? 'utf8' : null).catch(() => null) : h; if (t === null) faltam.push(`${k}: ${l}`); else if (alvo && !String(t).includes(`id="${alvo}"`)) faltam.push(`${k}: ${l} (sem âncora)`); }
    if (/<img(?![^>]*\balt=)/.test(h)) semAlt.push(k); if (/<script(?![^>]*\bsrc=)/.test(h) || /\son\w+="/.test(h) || /\sstyle="/.test(h)) scripts.push(k); }
  ok(`${PAGINAS.length} páginas: todo link, âncora e figura existe`, !faltam.length, faltam.slice(0, 8)); ok('toda figura tem descrição', !semAlt.length, semAlt); ok('nenhum script nem estilo embutido (a CSP bloquearia)', !scripts.length, scripts);
  // o site fala da experiência de quem joga, nunca de como o jogo é feito. De fora: a Política de Privacidade diz por lei quem recebe dados, e o endereço dos apps é um link
  const BASTIDOR = /three\.?js|webgl|pico-?cad|pico-?8|low.?poly|quaternius|blender|motor gráfico|game engine|\bengine\b|shader|pol[ií]gono|biblioteca de código|open.?source|código aberto|github|vercel|inteligência artificial|\bIA\b|claude|chatgpt|playwright|node\.?js|javascript/i, conta = [], pesadas = [], coladas = [];
  for (const k of PAGINAS) { const h = await readFile(join(dist, `${k}.html`), 'utf8'), t = h.replaceAll(/href="https:[^"]*\/apps-v[^"]*"/g, ''), m = k === 'privacidade' ? null : t.match(BASTIDOR); if (m) conta.push(`${k}: ${m[0]}`);
    for (const [, l] of h.matchAll(/<(?:img|source)[^>]*(?:src|srcset)="([^"]+)"/g)) if (!/\.webp$/.test(l) && l !== 'assets/abertura-logo.png') pesadas.push(`${k}: ${l}`);
    for (const [, l] of h.matchAll(/<(?:a|summary) class="botao[^>]*>([\s\S]*?)<\/(?:a|summary)>/g)) { const x = l.replace(/<[^>]+>/g, '\u0001').replace(/\u0001+/g, '\u0001').replace(/^\u0001|\u0001$/g, ''); if (/\S\u0001\S/.test(x)) coladas.push(`${k}: ${x}`); } }
  ok('nada nas páginas conta como o jogo é feito', !conta.length, conta); ok('toda figura das páginas em WebP', !pesadas.length, pesadas.slice(0, 4)); ok('nenhum botão com palavras coladas (JOGARAGORA, MENUFECHAR)', !coladas.length, coladas.slice(0, 4));
  const cred = await readFile(join(dist, 'licencas.txt'), 'utf8'); ok('os créditos públicos não citam pastas nem ferramentas do projeto', !/tools\/|js\/|assets\/|picocad|script/i.test(cred.split('\n--- ')[0]), cred.slice(0, 200));
  const mapa = await readFile(join(dist, 'sitemap.xml'), 'utf8'); ok('sitemap.xml com todas as páginas', PAGINAS.every((k) => mapa.includes(`/${k}.html<`)), PAGINAS.filter((k) => !mapa.includes(`/${k}.html<`))); }
{ const V = (await readFile(new URL('../../apps/android/app/build.gradle', import.meta.url), 'utf8')).match(/versionName '([^']+)'/)[1], pc = JSON.parse(await readFile(new URL('../../apps/windows/src-tauri/tauri.conf.json', import.meta.url), 'utf8')).version, h = await readFile(join(dist, 'inicio.html'), 'utf8'), no = h.match(/releases\/download\/apps-v(\d+\.\d+\.\d+)\//)?.[1] ?? '', casa = `https://github.com/folcloremundial/croacxpress/releases/download/apps-v${no}`, conta3 = (v) => v.split('.').reduce((t, n) => t * 1000 + +n, 0);
  ok('Baixar para Android e Baixar para PC apontam para a mesma versão, que nunca é mais nova que a da pasta apps/', V === pc && no && conta3(no) <= conta3(V) && [`${casa}/CroacXpress.apk`, `${casa}/CroacXpress-Instalador.exe`].every((u) => h.includes(`href="${u}"`)), [V, pc, no]);
  const a = JSON.parse(await readFile(join(dist, '.well-known/assetlinks.json'), 'utf8'))[0].target; ok('o site confia no app do Android (assetlinks.json)', a.package_name === 'br.com.croacxpress.jogo' && a.sha256_cert_fingerprints.length === 1 && /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(a.sha256_cert_fingerprints[0])); }
{ const J = async (f) => (await readFile(new URL(`../../js/${f}.js`, import.meta.url), 'utf8')), cat = await J('catalogo'), pesca = await J('pesca'), tro = await J('trofeus'), mar = await J('marcos'), viz = await J('vizinhos-dados'), ins = await J('insetos'), fan = await J('fantasias') + await J('skins'), erro = [], up = (t) => t.toUpperCase();
  for (const [, , preco, , L] of W.ROUPAS) for (const [id, n] of L) if (!(cat + fan).includes(up(n)) || !new RegExp(`\\b${id}\\b`).test(cat)) erro.push(n, id);
  for (const [, n] of W.MISSAO) if (!(cat + fan).includes(up(n))) erro.push(n);
  for (const [n, m] of [...W.FOLHAS, ...W.CASAS]) if (!cat.includes(`'${up(n)}'`)) erro.push(n);
  for (const [, , L] of W.PEIXES) for (const [id, n, raro, a, b, preco, frase] of L) { const l = pesca.split('\n').find((x) => x.trim().startsWith(`${id}: {`)) ?? ''; if (![`'${up(n)}'`, `[${a}, ${b}]`, `preco: ${preco},`, `'${up(frase)}'`, raro === 'Lendário' ? "'lenda'" : `'${raro.toLowerCase()}'`].every((t) => l.includes(t))) erro.push(n); }
  for (const [n, f] of W.LUGARES) if (!mar.includes(`'${up(n)}'`) || !mar.includes(`'${up(f)}'`)) erro.push(n);
  for (const [id, n, , onde, , premio, oi] of W.PEDIDOS) if (![up(n), up(premio), up(oi)].every((t) => viz.includes(t))) erro.push(n);
  for (const [, , , L] of W.TROFEUS) for (const [n, f] of L) if (!tro.includes(up(n)) || !tro.includes(up(f))) erro.push(n); for (const n of W.OURO) if (!tro.includes(up(n))) erro.push(n);
  for (const [n, f] of W.INSETOS) if (!new RegExp(`fome: ${f}\\b[^\\n]*'${up(n)}'|'${up(n)}'[^\\n]*fome: ${f}\\b`).test(ins)) erro.push(n);
  ok('wiki: nomes, preços, frases e prêmios iguais aos do jogo', !erro.length, erro); }

// ── no navegador
const nav = await chromium.launch(), dorme = (p) => p.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
const medir = (p) => p.evaluate(() => {
  const W = document.documentElement.clientWidth, fora = []; for (const e of document.querySelectorAll('header.topo > div *, .lateral *, main *, footer *')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1) && !e.closest('.gaveta .menu, .carrossel > *, .cenario')) fora.push(`${e.tagName}.${e.className} ${Math.round(r.left)}..${Math.round(r.right)}`); }
  for (const c of document.querySelectorAll('.carrossel')) if (c.scrollWidth <= c.clientWidth && innerWidth < 700 || getComputedStyle(c).overflowX !== 'auto') fora.push('carrossel parado');
  const letra = Math.min(...[...document.querySelectorAll('main p, main li, main td, main dd, main .conta, main span, main a, main small')].filter((e) => e.offsetWidth && e.textContent.trim() && !e.closest('.anuncio')).map((e) => parseFloat(getComputedStyle(e).fontSize)));
  const corta = [...document.querySelectorAll('.menu a, .botao, main h1, main h2, main h3, .nome, .etiqueta')].filter((e) => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim());
  const quebradas = [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src); return { W, larg: document.documentElement.scrollWidth, fora: fora.slice(0, 5), letra, corta, quebradas };
});
const visiveis = (p, sel) => p.$$eval(sel, (l) => l.filter((a) => { const r = a.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.width && r.top >= 0 && r.bottom <= innerHeight && (t === a || a.contains(t)); }).map((a) => a.getAttribute('href').replace('.html', '')));
const CEL = [[320, 568], [360, 800], [390, 844], [412, 915], [480, 1040]], PC = [[1366, 768], [1920, 1080]];
const tela = async ([w, h], cel) => {
  const c = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: cel ? 2 : 1, locale: 'pt-BR' }), p = await c.newPage(), erros = [], n = `${w}x${h}`; p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await c.addInitScript(() => { window.__pediu = []; Element.prototype.requestFullscreen = function () { __pediu.push('tela cheia'); return Promise.resolve(); }; try { Object.defineProperty(screen.orientation, 'lock', { value: (o) => { __pediu.push(o); return Promise.resolve(); } }); } catch {} });
  const mau = [], menu = []; let letra = 99, pediu = 0;
  for (const k of PAGINAS) {
    await p.goto(`${U}/${k}.html`); await dorme(p); const m = await medir(p); letra = Math.min(letra, m.letra); if (m.larg > m.W || m.fora.length || m.corta.length || m.quebradas.length) mau.push([k, m]);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight / 2)); if (cel) await p.locator('.gaveta summary').tap();   // no meio da página, o menu continua a um toque
    const v = await visiveis(p, cel ? '.gaveta .menu a' : '.lateral a'); if (TODAS.some((t) => !v.includes(t))) menu.push([k, TODAS.filter((t) => !v.includes(t))]);
    if (cel && k === 'inicio') { const g = await p.evaluate(() => { const r = document.querySelector('.gaveta .menu').getBoundingClientRect(), t = document.querySelector('header.topo').getBoundingClientRect(); return [Math.round(r.top - t.bottom), document.querySelector('header.topo').offsetHeight]; }); if (Math.abs(g[0]) > 7 || g[1] > 76) menu.push(['gaveta fora do lugar', g]);
      const solto = await p.evaluate(() => { const r = document.querySelector('.gaveta .menu').getBoundingClientRect(); return r.left; }); if (solto > 20) { await p.touchscreen.tap(8, 400); if (await p.evaluate(() => document.querySelector('.gaveta').open)) menu.push('tocar fora não fecha'); await p.locator('.gaveta summary').tap(); } }
    if (cel) await p.locator('.gaveta summary').tap(); if (cel && await p.evaluate(() => document.querySelector('.gaveta').open || document.querySelector('.gaveta .menu').checkVisibility())) menu.push([k, 'não fechou']); pediu += await p.evaluate(() => window.__pediu.length);
    if (fotos && (['inicio', 'wiki', 'wiki-roupas', 'personagens', 'historia', 'reclamacoes', 'suporte', 'wiki-peixes'].includes(k))) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${fotos}/${k}-${n}.png` }); if (cel && k === 'inicio') { await p.locator('.gaveta summary').tap(); await p.screenshot({ path: `${fotos}/menu-${n}.png` }); } }
  }
  ok(`${n}: ${PAGINAS.length} páginas sem corte, sem rolar para o lado e sem figura quebrada`, !mau.length, mau.slice(0, 3)); ok(`${n}: as ${TODAS.length} categorias do menu à mão em toda página, mesmo no meio dela`, !menu.length, menu.slice(0, 3));
  ok(`${n}: a menor letra do texto tem ${letra.toFixed(1)}px`, letra >= 14, letra); ok(`${n}: o site não pede tela cheia nem trava a tela`, !pediu, pediu); ok(`${n}: sem erros`, !erros.length, erros.slice(0, 3)); await c.close();
};
for (const L of [[[CEL[0], true], [CEL[1], true]], [[CEL[2], true], [CEL[3], true]], [[CEL[4], true], [PC[0], false]], [[PC[1], false]]]) await Promise.all(L.map((a) => tela(...a)));
// celular deitado no navegador, e o app instalado antes (PWA), que põe as páginas em pé
for (const [w, h] of [[800, 360], [932, 430]]) { const c = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(); await p.goto(`${U}/inicio.html`); await dorme(p); const m = await medir(p), topo = await p.evaluate(() => document.querySelector('header.topo').offsetHeight); await p.locator('.gaveta summary').tap(); const v = await visiveis(p, '.gaveta .menu a'); ok(`deitado ${w}x${h}: sem corte, menu inteiro e topo baixo (${topo}px)`, m.larg <= m.W && !m.fora.length && !m.corta.length && TODAS.every((t) => v.includes(t)) && topo <= 70, { m, v, topo }); if (fotos) await p.screenshot({ path: `${fotos}/deitado-${w}x${h}.png` }); await c.close(); }
{ const c = await nav.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }); await c.addInitScript(() => { window.__travas = []; const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q)); try { Object.defineProperty(screen.orientation, 'lock', { value: (o) => { __travas.push(o); return Promise.resolve(); } }); } catch {} });
  const p = await c.newPage(); await p.goto(`${U}/guia.html`); const t = await p.evaluate(() => window.__travas); ok('app instalado aberto por um link: a página do site fica em pé', t.join() === 'portrait-primary', t); await c.close(); }
await nav.close(); s.close(); console.log(ruim ? `${ruim} falha(s)` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
