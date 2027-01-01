// O site de mentira dos testes dos apps: o dist desta branch, a api de verdade e uma Stripe de mentira, em https://croacxpress.com.br (o navegador do
// app é apontado para cá). Só serve para testar: nada daqui vai para o app nem para o site. Precisa do redis-server.
//   STRIPE_SECRET_KEY=sk_test_de_mentira npm run build && node apps/teste/servidor.mjs [porta] [digital extra do certificado do APK]
import { rotaDeVerdade } from '../../tools/sapo/rotas.mjs';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ligarCaderno, ligarCorreio } from '../../tools/sapo/caderno-de-verdade.mjs';
const [porta = '8443', digital] = process.argv.slice(2), raiz = fileURLToPath(new URL('../..', import.meta.url));
Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk_test_de_mentira', STORAGE_KV_REST_API_URL: 'https://caderno.test', STORAGE_KV_REST_API_TOKEN: 'token-de-mentira' });
const COR = await ligarCorreio(); Object.assign(process.env, { SMTP_USER: 'brejo', SMTP_PASS: 'x', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(COR.porta), SMTP_FROM: 'correio@brejo.test' });
const CAD = await ligarCaderno(), S = new Map(), J = (d, status = 200) => new Response(JSON.stringify(d), { status }); let n = 0;
globalThis.fetch = async (u, o) => {
  u = String(u); if (u === 'https://caderno.test') return CAD.atende(o); const url = new URL(u), c = url.pathname; if (url.hostname !== 'api.stripe.com') throw new Error('fora');
  if (c === '/v1/checkout/sessions' && o.method === 'POST') {
    const q = new URLSearchParams(o.body), id = `cs_test_app${1e9 + ++n}`, L = 'line_items[0]';
    const d = { id, url: `https://checkout.stripe.com/c/pay/${id}`, status: 'open', payment_status: 'unpaid', livemode: false, currency: q.get(`${L}[price_data][currency]`), amount_total: +q.get(`${L}[price_data][unit_amount]`), customer_details: { email: q.get('customer_email') }, metadata: {}, line_items: { data: [{ quantity: 1, price: { product: q.get(`${L}[price_data][product]`) ?? 'prod_solto' } }] }, volta: q.get('success_url').replace('{CHECKOUT_SESSION_ID}', id), payment_intent: { latest_charge: { refunded: false } } };
    S.set(id, d); return J(d);
  }
  const d = S.get(c.split('/')[4]); return d ? J(d) : J({ data: [], has_more: false }, c === '/v1/checkout/sessions' ? 200 : 404);
};
const API = {}; for (const r of ['create-checkout', 'verify-purchase', 'loja', 'mercadopago/checkout', 'mercadopago/verify', 'save-nuvem', 'metrica']) API[r] = await rotaDeVerdade(r);
let dist = join(raiz, 'dist'); const VERCEL = JSON.parse(await readFile(join(raiz, 'vercel.json'), 'utf8')), JOGAR = 'jogar.croacxpress.com.br', SO_SITE = new RegExp(`^${VERCEL.redirects[0].source.replace(':pagina', '').replace('.html', '\\.html')}$`);
const cab = Object.fromEntries(JSON.parse(await readFile(join(raiz, 'vercel.json'), 'utf8')).headers[0].headers.map((h) => [h.key, h.value]));
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const tmp = mkdtempSync(join(tmpdir(), 'croac-')), [chave, cert] = [join(tmp, 'k.pem'), join(tmp, 'c.pem')];
// uma autoridade só para o teste: o Android simulado passa a confiar nela (android.mjs), e o Chrome vê um site seguro, como o de verdade
const ssl = (...a) => execFileSync('openssl', a, { stdio: 'ignore', cwd: tmp, env: { ...process.env, MSYS_NO_PATHCONV: '1' } });
writeFileSync(join(tmp, 'ext'), 'subjectAltName=DNS:croacxpress.com.br,DNS:jogar.croacxpress.com.br,DNS:checkout.stripe.com\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n');
ssl('req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', 'ca.key', '-out', 'ca.pem', '-subj', '/CN=Autoridade de teste do brejo', '-addext', 'keyUsage=critical,keyCertSign,cRLSign');
ssl('req', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'k.pem', '-out', 'c.csr', '-subj', '/CN=croacxpress.com.br'); ssl('x509', '-req', '-in', 'c.csr', '-CA', 'ca.pem', '-CAkey', 'ca.key', '-CAcreateserial', '-days', '2', '-extfile', 'ext', '-out', 'c.pem');
if (process.env.AUTORIDADE) copyFileSync(join(tmp, 'ca.pem'), process.env.AUTORIDADE);
// o teste do iPhone (apps/iphone): a página ganha uma sonda que conta como está, porque no Safari ninguém olha por dentro
const IPHONE = process.env.IPHONE ? (await import('../iphone/controle.mjs')).controle : null, SONDA = '<script src="/__teste/sonda.js"></script>';
https.createServer({ key: readFileSync(chave), cert: readFileSync(cert) }, async (q, s) => {
  const casa = q.headers.host?.split(':')[0], u = new URL(q.url, `https://${q.headers.host}`), rota = u.pathname.match(/^\/api\/([a-z/-]+)$/)?.[1], html = (t) => { s.writeHead(200, { 'content-type': TIPO['.html'] }); s.end(t); };
  console.log(new Date().toISOString().slice(11, 19), q.method, casa, u.pathname);
  if (IPHONE && u.pathname.startsWith('/__teste/')) { const t = await IPHONE(q, u); if (t !== undefined) { s.writeHead(200, { 'content-type': u.pathname.endsWith('.js') ? TIPO['.js'] : 'text/plain; charset=utf-8' }); return s.end(t); } }
  if (casa === 'checkout.stripe.com') { const d = S.get(u.pathname.split('/')[3]); if (u.searchParams.has('pagar')) { Object.assign(d, { status: 'complete', payment_status: 'paid' }); s.writeHead(303, { location: d.volta }); return s.end(); } return html(`<!doctype html><title>Stripe de mentira</title><meta name="viewport" content="width=device-width"><body style="font:28px sans-serif;padding:2em">Página de pagamento (de mentira)<p><a id="pagar" href="?pagar=1">PAGAR</a>${IPHONE ? SONDA : ''}`); }
  if (u.pathname === '/__teste/codigo') { s.writeHead(200); return s.end(COR.cartas.findLast((c) => c.para === u.searchParams.get('email'))?.texto.match(/\b\d{6}\b/)?.[0] ?? ''); }
  if (u.pathname === '/__teste/dist') { dist = u.searchParams.get('pasta'); s.writeHead(200); return s.end(); }   // troca a versão publicada no meio do teste
  if (casa === JOGAR && SO_SITE.test(u.pathname)) { s.writeHead(307, { location: `https://croacxpress.com.br${u.pathname}` }); return s.end(); }
  if (rota) { const p = []; for await (const c of q) p.push(c); const b = Buffer.concat(p), f = API[rota]?.[q.method], r = f ? await f(new Request(u, { method: q.method, headers: { 'x-forwarded-for': '10.0.0.9', ...q.headers }, body: b.length ? b : undefined })) : new Response('{}', { status: 405 }); const t = await r.text(); console.log('  resposta', rota, r.status, rota === 'verify-purchase' ? t.slice(0, 60) : ''); s.writeHead(r.status, { ...cab, ...Object.fromEntries(r.headers) }); return s.end(t); }
  try {
    const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1); let b = await readFile(join(dist, f));
    if (digital && f === '.well-known/assetlinks.json') { const a = JSON.parse(b); a[0].target.sha256_cert_fingerprints.push(digital); b = JSON.stringify(a); }
    if (IPHONE && /^(index|inicio)\.html$/.test(f)) b = String(b).replace('<head>', `<head>${SONDA}`);
    s.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', ...cab }); s.end(b);
  } catch { s.writeHead(404, cab); s.end(); }
}).listen(+porta, '0.0.0.0', () => console.log(`pronto na porta ${porta}`));
