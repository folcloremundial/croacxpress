// Vigia diária do site no ar (croacxpress.com.br): abre o jogo publicado num celular deitado, toca em COMEÇAR e confere
// erro, bloqueio da CSP e arquivo que não carregou; a loja (modo real, caderno ligado, preços iguais ao catálogo do
// repositório); o painel fechado; as páginas legais; os cabeçalhos de segurança; e os anúncios (código no site, ads.txt e
// o script do anúncio respondendo). Não compra nada, não pede anúncio de verdade (o navegador do teste bloqueia o
// Google) e não entra nas contagens de visita (bloqueia o Web Analytics e o /api/metrica).
//   node tools/sapo/ci-producao.mjs [endereço] [foto.png] [relatório.md]
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [URL0 = 'https://croacxpress.com.br', FOTO, RELATORIO] = process.argv.slice(2), BASE = URL0.replace(/\/+$/, ''), t0 = Date.now();
const res = []; const ok = (grupo, nome, v, d = '', grave = true) => { res.push({ grupo, nome, ok: !!v, d: v ? '' : String(d), grave }); console.log(v ? 'ok    ' : grave ? 'FALHOU' : 'aviso ', `[${grupo}]`, nome, v ? '' : d); };
const pega = async (caminho, op) => { try { const r = await fetch(BASE + caminho, { redirect: 'follow', ...op }); return { status: r.status, cab: r.headers, texto: await r.text() }; } catch (e) { return { status: 0, erro: e.message, cab: new Headers(), texto: '' }; } };
const ANUNCIO = /googlesyndication|doubleclick|googleadservices|googletagservices|fundingchoices|adtrafficquality|adsterra|effectivegatecpm|highperformanceformat/i;

// ── 1. o jogo abre e roda ──
const inicio = await pega('/');
ok('site', 'o site responde', inicio.status === 200, `status ${inicio.status} ${inicio.erro ?? ''}`);
{
  const nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await nav.newContext({ locale: 'pt-BR', viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.route(/\/_vercel\/insights\/|\/api\/metrica/, (r) => r.fulfill({ status: 204, body: '' }));   // a vigia não conta como visita
  await ctx.route(ANUNCIO, (r) => r.abort());                                                          // nem pede anúncio
  const p = await ctx.newPage(), erros = [], faltou = new Set();
  await p.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => { if (!/googlesyndication|doubleclick|google/.test(e.blockedURI)) console.error(`CSP bloqueou ${e.violatedDirective}: ${e.blockedURI}`); }));
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/AudioContext|autoplay|fullscreen|Failed to load resource|ERR_FAILED|adsbygoogle|googlesyndication/i.test(m.text())) erros.push(m.text()); });
  p.on('response', (r) => { const u = new URL(r.url()); if (r.url().startsWith(BASE) && r.status() >= 400 && !/^\/api\//.test(u.pathname)) faltou.add(`${u.pathname} (${r.status()})`); });
  p.on('requestfailed', (r) => { if (r.url().startsWith(BASE) && !ANUNCIO.test(r.url()) && !/\/_vercel\/|\/api\/metrica/.test(r.url())) faltou.add(`${new URL(r.url()).pathname} (${r.failure()?.errorText})`); });
  await p.goto(BASE + '/', { timeout: 60000 }).catch((e) => erros.push(`não abriu: ${e.message}`));
  const abriu = await p.waitForFunction(() => !document.getElementById('carregando'), null, { timeout: 120000, polling: 500 }).then(() => true, () => false);
  ok('site', 'o jogo carrega (a tela de carregando some)', abriu, 'ficou presa no carregando por 2 minutos');
  if (abriu) { await p.waitForTimeout(1500); await p.touchscreen.tap(600, 217); await p.waitForTimeout(10000); for (let k = 0; k < 3; k++) { await p.touchscreen.tap(422, 300); await p.waitForTimeout(1200); } }
  ok('site', 'a página continua de pé depois de começar o jogo', await p.evaluate(() => !!document.querySelector('canvas')).catch(() => false), 'sem canvas');
  if (FOTO) await p.screenshot({ path: FOTO }).catch(() => {});
  ok('site', 'console sem erro e a CSP não bloqueou nada do jogo', !erros.length, erros.slice(0, 5).join(' | '));
  ok('site', 'nenhum arquivo do jogo faltando (texturas, modelos, sons)', !faltou.size, [...faltou].slice(0, 8).join(', '));
  await nav.close();
}

// ── 2. loja: modo real, caderno ligado, preços iguais ao catálogo do repositório ──
{
  const r = await pega('/api/create-checkout'); let j = null; try { j = JSON.parse(r.texto); } catch {}
  ok('loja', 'a loja responde', r.status === 200 && j, `status ${r.status}`);
  if (j) {
    ok('loja', 'Stripe em modo real (chave de produção)', j.real === true, `real = ${j.real}`);
    ok('loja', 'caderno das compras ligado (Upstash)', j.registro === true, `registro = ${j.registro}`);
    const { PRODUTOS, PASSE } = await import('../../api/_catalogo.js'), esperado = PRODUTOS[PASSE].precos;
    const dif = Object.entries(esperado).filter(([m, v]) => j.precos?.[m]?.valor !== v).map(([m, v]) => `${m}: no ar ${j.precos?.[m]?.valor ?? 'nada'}, no main ${v}`);
    ok('loja', 'preço do Passe no ar igual ao do repositório', !dif.length, dif.join('; ') + ' (se o main mudou o preço, falta publicar na Vercel)', false);
  }
  const painel = await pega('/api/painel');
  ok('loja', 'painel de números fechado sem a chave', painel.status === 401 || painel.status === 503 || painel.status === 429, `status ${painel.status}`);
}

// ── 3. páginas legais e cabeçalhos ──
for (const f of ['termos.html', 'privacidade.html', 'suporte.html']) { const r = await pega('/' + f); ok('site', `página ${f} no ar`, r.status === 200 && r.texto.length > 500, `status ${r.status}`); }
{
  const vercel = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8')), cab = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key.toLowerCase(), h.value]));
  const faltam = Object.keys(cab).filter((k) => !inicio.cab.get(k)); ok('site', 'cabeçalhos de segurança no ar', !faltam.length, faltam.join(', '));
  const csp = inicio.cab.get('content-security-policy'); ok('site', 'CSP no ar igual à do repositório', !csp || csp === cab['content-security-policy'], 'diferente (se o main mudou, falta publicar na Vercel)', false);
}

// ── 4. anúncios ──
{
  const html = inicio.texto, cliente = html.match(/adsbygoogle\.js\?client=(ca-pub-\d{16})/)?.[1];
  ok('anúncios', 'código do AdSense no site', !!cliente, 'o site no ar não tem o código de anúncio (NEXT_PUBLIC_ADSENSE_CLIENT vazio na Vercel no último build)', false);
  if (cliente) {
    const ads = await pega('/ads.txt'); ok('anúncios', 'ads.txt no ar e da mesma conta', ads.status === 200 && ads.texto.includes(cliente.slice(3)), `status ${ads.status}`);
    const s = await fetch(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cliente}`).then((r) => r.status, () => 0);   // só baixa o script: não pede anúncio
    ok('anúncios', 'script do anúncio responde', s === 200, `status ${s}`);
  }
  const outros = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((u) => /^https?:/.test(u) && !/googlesyndication/.test(u));
  for (const u of outros) { const s = await fetch(u, { method: 'GET' }).then((r) => r.status, () => 0); ok('anúncios', `script de fora responde: ${new URL(u).host}`, s === 200, `status ${s}`); }
}

const falhas = res.filter((x) => !x.ok && x.grave), avisos = res.filter((x) => !x.ok && !x.grave), seg = ((Date.now() - t0) / 1000).toFixed(0);
console.log(falhas.length ? `${falhas.length} FALHA(S)` : 'TUDO CERTO', avisos.length ? `(${avisos.length} aviso(s))` : '');
if (RELATORIO) {
  const NOME = { site: 'Jogo no ar', loja: 'Loja e painel', anúncios: 'Anúncios' }, L = [`### Site no ar (${BASE.replace(/^https?:\/\//, '')}): ${falhas.length ? `❌ ${falhas.length} problema(s)` : '✅ tudo funcionando'}${avisos.length ? `, ${avisos.length} aviso(s)` : ''}`, ''];
  for (const g of [...new Set(res.map((x) => x.grupo))]) { const l = res.filter((x) => x.grupo === g), r = l.filter((x) => !x.ok); L.push(`- ${r.length ? (r.some((x) => x.grave) ? '❌' : '⚠️') : '✅'} **${NOME[g] ?? g}:** ${r.length ? r.map((x) => `${x.nome}: ${x.d.replace(/\|/g, '/').slice(0, 250)}`).join(' / ') : `${l.length} conferência(s) ok`}`); }
  L.push('', `Tempo: ${seg} s.`, ''); await writeFile(RELATORIO, L.join('\n'));
}
process.exit(falhas.length ? 1 : 0);
