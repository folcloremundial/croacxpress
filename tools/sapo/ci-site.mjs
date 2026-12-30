// Revisão automática: abre o site de produção (dist/, já construído com `npm run build`) com os mesmos cabeçalhos do
// vercel.json (CSP incluída) num Chromium de celular deitado, toca para começar e deixa rodar. Falha se der erro no
// console, bloqueio da CSP, pedido para site de fora, se a tela de carregando não sumir, ou se arquivo interno vazar.
//   node tools/sapo/ci-site.mjs [pasta dist] [foto.png] [relatório.md]
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [pasta = 'dist', foto, relatorio] = process.argv.slice(2), DIST = resolve(pasta), t0 = Date.now();
const res = []; const ok = (nome, v, d = '') => { res.push({ nome, ok: !!v, d: v ? '' : String(d) }); console.log(v ? 'ok    ' : 'FALHOU', nome, v ? '' : d); };

const vercel = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));
const cab = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));
cab['Content-Security-Policy'] = cab['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');   // aqui o servidor é http
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, s) => {
  const f = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/+/, '') || 'index.html';
  if (f.startsWith('..')) { s.writeHead(403); return s.end(); }
  // só existem na Vercel: o contador anônimo (/api/metrica) e o script do Web Analytics
  if (f === 'api/metrica') { s.writeHead(204, cab); return s.end(); }
  if (f === '_vercel/insights/script.js') { s.writeHead(200, { 'content-type': 'text/javascript', ...cab }); return s.end(''); }
  try { const b = await readFile(join(DIST, f)); s.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', ...cab }); s.end(b); }
  catch { s.writeHead(404, cab); s.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`;

const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await nav.newContext({ locale: 'pt-BR', viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await ctx.newPage(), erros = [], fora = new Set(), faltou = new Set();
await p.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP bloqueou ${e.violatedDirective}: ${e.blockedURI}`)));
p.on('pageerror', (e) => erros.push(e.message));
p.on('console', (m) => { if (m.type() === 'error' && !/AudioContext|autoplay|fullscreen|Failed to load resource/i.test(m.text())) erros.push(m.text()); });
p.on('response', (r) => { if (r.status() === 404) faltou.add(new URL(r.url()).pathname); });
p.on('request', (r) => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) fora.add(new URL(r.url()).host); });

await p.goto(url);
const abriu = await p.waitForFunction(() => !document.getElementById('carregando'), null, { timeout: 90000, polling: 300 }).then(() => true, () => false);
ok('a tela de carregando some (o jogo abre)', abriu, 'ficou presa no carregando por 90 s');
ok('o jogo publicado não tem os atalhos de teste', await p.evaluate(() => !('__jogo' in window)), '__jogo existe no site publicado');
if (abriu) { await p.waitForTimeout(1500); await p.touchscreen.tap(600, 217); await p.waitForTimeout(9000); for (let k = 0; k < 4; k++) { await p.touchscreen.tap(422, 300); await p.waitForTimeout(1200); } }   // COMEÇAR no menu, depois toques para passar as falas do Chefe
ok('a página continua de pé depois de tocar e esperar', await p.evaluate(() => !!document.querySelector('canvas')).catch(() => false), 'sem canvas');
if (foto) await p.screenshot({ path: foto });
ok('console sem erro e a CSP não bloqueou nada', !erros.length, erros.slice(0, 5).join(' | '));
ok('nenhum arquivo do jogo faltando (404)', !faltou.size, [...faltou].join(', '));
ok('nenhum pedido para site de fora (sem AdSense neste teste)', !fora.size, [...fora].join(', '));
for (const f of ['js/main.js.map', 'README.md', 'package.json', 'construir.mjs', 'CLAUDE.md', 'api/_stripe.js', 'tools/sapo/bancada.mjs', '.git/config'])
  ok(`arquivo interno fora do site: ${f}`, (await fetch(url + f)).status === 404, 'está sendo servido');
const html = await (await fetch(url)).text();
ok('index.html sem script embutido (a CSP bloquearia)', !/<script(?![^>]*\ssrc=)/i.test(html));
await nav.close(); srv.close();

const falhou = res.filter((x) => !x.ok), seg = ((Date.now() - t0) / 1000).toFixed(0);
console.log(falhou.length ? `${falhou.length} FALHA(S)` : `TUDO CERTO (${seg} s)`);
if (relatorio) await writeFile(relatorio, [`### Site de produção (dist): ${falhou.length ? `❌ ${falhou.length} problema(s)` : '✅ abre com a CSP ligada, sem erro'}`, '', '| | Conferência | Detalhe |', '|---|---|---|', ...res.map((x) => `| ${x.ok ? '✅' : '❌'} | ${x.nome} | ${x.d.replace(/\|/g, '/').slice(0, 200)} |`), '', `Tempo: ${seg} s.`, ''].join('\n'));
process.exit(falhou.length ? 1 : 0);
