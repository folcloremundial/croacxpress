// A Loja do Brejo de ponta a ponta: preços, cupom único, moedas entregues uma vez só, devolução e o jogo pronto (dist) comprando de verdade.
// Stripe e Mercado Pago são de mentira; o caderno é um Redis de verdade, para as travas serem as de verdade.
//   STRIPE_SECRET_KEY=sk_test_de_mentira npm run build && node tools/sapo/testar-pagamentos.mjs [partes: api,jogo] [pasta das fotos]
import { rotaDeVerdade } from './rotas.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
import { createHmac } from 'node:crypto';
import { ligarCaderno, ligarCorreio } from './caderno-de-verdade.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [quais = 'api,jogo', FOTOS] = process.argv.slice(2), raiz = new URL('../..', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };

Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk_test_de_mentira', MERCADOPAGO_ACCESS_TOKEN: 'TEST-token-de-mentira', MERCADOPAGO_WEBHOOK_SECRET: 'segredo-mp', STORAGE_KV_REST_API_URL: 'https://caderno.test', STORAGE_KV_REST_API_TOKEN: 'token-de-mentira', VIP_EMAILS: 'vip@brejo.com' });
const COR = await ligarCorreio(); Object.assign(process.env, { SMTP_USER: 'brejo', SMTP_PASS: 'x', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(COR.porta), SMTP_FROM: 'correio@brejo.test' });
const CAD = await ligarCaderno(), rede = globalThis.fetch, S = new Map(), O = new Map(); let n = 0;
const J = (d, status = 200) => new Response(JSON.stringify(d), { status });
globalThis.fetch = async (u, o) => {
  u = String(u); if (u === 'https://caderno.test') return CAD.atende(o); const url = new URL(u), c = url.pathname;
  if (url.hostname === 'api.stripe.com') {
    const q = new URLSearchParams(o.body ?? ''), id = c.split('/')[4], s = S.get(id), L = 'line_items[0]';
    if (c === '/v1/checkout/sessions' && o.method === 'POST') {
      const novo = `cs_test_loja${String(1e9 + ++n)}`, d = { id: novo, url: `https://checkout.stripe.com/c/pay/${novo}`, status: 'open', payment_status: 'unpaid', livemode: false, currency: q.get(`${L}[price_data][currency]`), amount_total: +q.get(`${L}[price_data][unit_amount]`) * +q.get(`${L}[quantity]`), customer_details: { email: q.get('customer_email') }, metadata: Object.fromEntries(['loja', 'produto', 'conta', 'cupom'].filter((k) => q.has(`metadata[${k}]`)).map((k) => [k, q.get(`metadata[${k}]`)])), line_items: { data: [{ quantity: 1, price: { product: q.get(`${L}[price_data][product]`) ?? 'prod_solto' } }] }, volta: q.get('success_url'), payment_intent: { latest_charge: { refunded: false } } };
      S.set(novo, d); return J(d);
    }
    if (c.endsWith('/expire')) { if (s?.status !== 'open') return J({ error: { type: 'invalid_request_error' } }, 400); s.status = 'expired'; return J(s); }
    if (c === '/v1/checkout/sessions') return J({ data: [...S.values()].filter((d) => d.customer_details.email === url.searchParams.get('customer_details[email]')), has_more: false });
    return s ? J(s) : J({ error: {} }, 404);
  }
  if (url.hostname === 'api.mercadopago.com') {
    const id = c.split('/')[3], d = O.get(id);
    if (c === '/v1/orders' && o.method === 'POST') { const b = JSON.parse(o.body), novo = `ORDTST${String(1e12 + ++n)}`, x = { ...b, id: novo, status: 'created', status_detail: 'created', currency: 'BRL', total_paid_amount: '0.00', created_date: new Date().toISOString(), checkout_url: `https://www.mercadopago.com.br/checkout/v1/redirect?order_id=${novo}` }; O.set(novo, x); return J(x); }
    if (c.endsWith('/cancel')) { if (!['created', 'action_required'].includes(d?.status)) return J({ errors: [{ code: 'cannot_cancel_order' }] }, 409); d.status = 'canceled'; return J(d); }
    if (c === '/v1/orders') return J({ data: [...O.values()].filter((x) => x.external_reference === url.searchParams.get('external_reference')) });
    return d ? J(d) : J({}, 404);
  }
  if (u.startsWith('https://')) throw new Error('fora'); return rede(u, o);
};
const paga = (id) => (S.has(id) ? Object.assign(S.get(id), { status: 'complete', payment_status: 'paid' }) : Object.assign(O.get(id), { status: 'processed', status_detail: 'accredited', total_paid_amount: O.get(id).total_amount }));
const devolve = (id) => { if (S.has(id)) S.get(id).payment_intent.latest_charge.refunded = true; else Object.assign(O.get(id), { status: 'refunded', status_detail: 'refunded' }); };
const API = {}; for (const r of ['create-checkout', 'verify-purchase', 'loja', 'mercadopago/checkout', 'mercadopago/verify', 'mercadopago/webhook', 'save-nuvem']) API[r] = await rotaDeVerdade(r);
const { PRODUTOS, valorCerto } = await import('../../api/_catalogo.js'), { contaDe } = await import('../../api/_loja.js'), { chavePublica } = await import('../../api/_selo.js'), C = await import('../../src/config/loja.js'), { SKINS } = await import('../../js/catalogo.js');
const erroReal = console.error; console.error = () => {};
const cab = Object.fromEntries(JSON.parse(await readFile(`${raiz}/vercel.json`, 'utf8')).headers[0].headers.map((h) => [h.key, h.value])); cab['Content-Security-Policy'] = cab['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' }; let ip = 0; const pedidos = [];
const srv = http.createServer(async (q, s) => {
  const u = new URL(q.url, `http://${q.headers.host}`), rota = u.pathname.match(/^\/api\/([a-z/-]+)$/)?.[1];
  if (rota) { const p = []; for await (const c of q) p.push(c); const b = Buffer.concat(p), f = API[rota]?.[q.method], h = { 'x-forwarded-for': `10.${++ip >> 8 & 255}.${ip & 255}.9`, ...q.headers }; if (b.length) pedidos.push([rota, JSON.parse(b)]); const r = f ? await f(new Request(u, { method: q.method, headers: h, body: b.length ? b : undefined })) : new Response('{}', { status: 405 }); s.writeHead(r.status, { ...cab, ...Object.fromEntries(r.headers) }); s.end(await r.text()); return; }
  try { const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1), b = await readFile(join(raiz, 'dist', f)); s.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', ...cab }); s.end(b); } catch { s.writeHead(404); s.end(); }
}); await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}`;
const A1 = 'aparelho-aaaaaaaaaaaaaaaa', A2 = 'aparelho-bbbbbbbbbbbbbbbb', carta = (email) => [...COR.cartas].reverse().find((c) => c.para === email.trim().toLowerCase()), chama = async (rota, corpo, h = {}) => { const r = await rede(`${URL0}/api/${rota}`, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(corpo) }); return { s: r.status, d: await r.json() }; };
/** JÁ COMPREI: pede o código ao e-mail (como a tela) e devolve os 6 números que chegaram */
const codigoPara = async (email, aparelho) => { await chama('save-nuvem', { acao: 'codigo', aparelho, email, para: 'compras' }); return carta(email)?.texto.match(/\b\d{6}\b/)?.[0]; };
const cupomDe = (e) => CAD.comando('GET', `croac:local:coupon50:${contaDe(e)}`), abre = async (onde, productId, email, useCoupon = false, aparelho = A1) => { const r = await chama(onde === 'mp' ? 'mercadopago/checkout' : 'create-checkout', { productId, email, useCoupon, aparelho }); return { ...r, id: r.d.ordem ?? r.d.compra ?? r.d.url?.split('/').at(-1) }; }, valor = (id) => S.get(id)?.amount_total ?? Math.round(+O.get(id)?.total_amount * 100), entrega = async (compra, aparelho = A1) => (await chama('loja', { aparelho, compra })).d.itens?.[0];

const T = {
  async api() {
    const quer = { 'passe-completo': 1490, no_ads_bundle: 290, coins_650: 290, coins_1400: 590, coins_2200: 790, skin_galinha: 290, skin_fantasma: 390, skin_astronauta: 490, skin_dragao: 790 };
    for (const [id, v] of Object.entries(quer)) ok(`${id}: ${v}`, PRODUTOS[id].precos.BRL === v); ok('moedas de cada pacote', [650, 1400, 2200].every((m) => PRODUTOS[`coins_${m}`].moedas === m)); ok('checkout antigo de R$ 9,90 continua válido para pedidos pendentes', valorCerto('coins_2200', 'BRL', 990));
    ok('a tela mostra o preço do servidor', [...C.PACOTES, ...C.ESPECIAIS].every((p) => p.centavos === PRODUTOS[p.id === 'pass_complete' ? 'passe-completo' : p.id].precos.BRL && (!p.moedas || p.moedas === PRODUTOS[p.id].moedas)) && Object.entries(SKINS).every(([id, o]) => (o.missao ? !PRODUTOS[`skin_${id}`] : PRODUTOS[`skin_${id}`].precos.BRL === C.REAIS[o.faixa])));
    for (const onde of ['stripe', 'mp']) for (const [id, v] of Object.entries({ ...quer, pass_complete: 1490 })) { if (onde === 'stripe' && /passe|pass_/.test(id)) continue; const r = await abre(onde, id, 'preco@brejo.com'); ok(`${onde}: ${id} abre por ${v}`, r.s === 200 && valor(r.id) === v, r); }
    ok('pass_complete na Stripe', valor((await chama('create-checkout', { productId: 'pass_complete', moeda: 'BRL', email: 'preco@brejo.com', useCoupon: false, aparelho: A1 })).d.url.split('/').at(-1)) === 1490);
    // anti-trapaça: nada além do código, do e-mail e do cupom
    for (const rota of ['create-checkout', 'mercadopago/checkout']) for (const [nome, mais] of [['preço', { price: 1 }], ['valor', { amount: 1 }], ['quantidade 0', { quantity: 0 }], ['quantidade negativa', { quantity: -5 }], ['moedas', { moedas: 99999 }], ['cupom em texto', { useCoupon: 'true' }], ['ID inexistente', { productId: 'coins_99999' }], ['ID herdado', { productId: 'constructor' }], ['roupa que não se vende', { productId: 'skin_mimico' }], ['ID que é lista', { productId: ['coins_650'] }], ['e-mail com script', { email: '<script>alert(1)</script>' }]]) { const r = await chama(rota, { productId: 'coins_650', email: 'a@brejo.com', aparelho: A1, ...mais }); ok(`${rota}: ${nome} é recusado`, r.s === 400, r); }
    ok('outro site não compra nem resgata', (await chama('loja', { aparelho: A1, compra: 'cs_test_loja1000000001' }, { origin: 'https://copia.test' })).s === 403);

    // moedas: 20 pedidos ao mesmo tempo, de 20 aparelhos
    for (const onde of ['stripe', 'mp']) {
      const { id } = await abre(onde, 'coins_1400', `moeda-${onde}@brejo.com`); ok(`${onde}: sem pagar, nada`, !(await entrega(id)).recibo); paga(id);
      const R = await Promise.all(Array.from({ length: 20 }, (_, k) => entrega(id, `aparelho-paralelo-${String(k).padStart(4, '0')}`))); ok(`${onde}: 20 resgates juntos, um só leva 1400`, R.filter((r) => r.como === 'pago' && r.moedas === 1400 && r.recibo).length === 1 && R.filter((r) => r.como === 'entregue' && !r.recibo).length === 19, R.map((r) => r.como));
      const dono = R.findIndex((r) => r.recibo); ok(`${onde}: o mesmo aparelho recebe o mesmo recibo, não outra compra`, (await entrega(id, `aparelho-paralelo-${String(dono).padStart(4, '0')}`)).compra === id); ok(`${onde}: JÁ COMPREI não entrega de novo`, (await chama('loja', { aparelho: A2, email: `moeda-${onde}@brejo.com`, codigo: await codigoPara(`moeda-${onde}@brejo.com`, A2) })).d.itens.every((i) => i.como === 'entregue'));
    }
    { const { id } = await abre('mp', 'coins_650', 'caiu@brejo.com'); paga(id); CAD.fora = true; const r = await chama('loja', { aparelho: A1, compra: id }), v = await abre('mp', 'coins_650', 'caiu@brejo.com'); CAD.fora = false; ok('caderno fora do ar: moeda não sai e a loja não vende', r.s === 503 && v.s === 503, [r, v]); ok('voltou: a moeda paga chega', (await entrega(id)).moedas === 650); }
    { const { id } = await abre('stripe', 'coins_650', 'valor@brejo.com'); paga(id).amount_total = 1; ok('pagou outra quantia: não entrega', (await entrega(id)).como === 'valor'); }

    // cupom
    const E = 'Cupom@Brejo.com', e = 'cupom@brejo.com'; ok('sem a compra, não há cupom', (await abre('mp', 'coins_650', e, true)).d.erro === 'cupom');
    const ads = await abre('mp', 'no_ads_bundle', E); ok('cupom não vale no próprio Sem Anúncios', (await abre('mp', 'no_ads_bundle', e, true)).d.erro === 'cupom'); ok('aberto e não pago: ainda sem cupom', (await cupomDe(e)) === null); paga(ads.id);
    const g = await entrega(ads.id); ok('Sem Anúncios pago: recibo e cupom liberado', g.recibo && g.cupom === true && (await cupomDe(e)) === 'available', g);
    const c1 = await abre('mp', 'skin_dragao', e, true); ok('metade: 790 vira 395', valor(c1.id) === 395, c1); const c2 = await abre('stripe', 'coins_650', e, true); ok('piso: 290 vira 200, não 145', valor(c2.id) === 200, c2); ok('só um pagamento com desconto aberto: o anterior foi cancelado', O.get(c1.id).status === 'canceled');
    const juntos = await Promise.all(Array.from({ length: 6 }, () => abre('mp', 'coins_2200', e, true))), abertos = [...S.values(), ...O.values()].filter((d) => ['open', 'created'].includes(d.status) && (d.metadata?.cupom === '1' || d.external_reference?.startsWith('cxl_1_'))); ok('seis tentativas juntas: sobra no máximo um pagamento aberto com desconto', juntos.some((r) => r.s === 200) && abertos.length === 1, abertos.map((d) => d.id));
    const c3 = await abre('stripe', 'pass_complete', e, true); ok('passe com cupom: 745', valor(c3.id) === 745, c3); paga(c3.id); ok('pago e ainda sem confirmar: não abre outro desconto', (await abre('mp', 'coins_650', e, true)).d.erro === 'cupom_em_uso');
    const p = await chama('verify-purchase', { aparelho: A1, session_id: c3.id }); ok('o passe com cupom abre os capítulos e o cupom fica usado', p.d.fullGameUnlocked === true && (await cupomDe(e)) === 'used', p); ok('cupom usado não volta', (await abre('mp', 'coins_650', e, true)).d.erro === 'cupom');
    await entrega(ads.id, A2); const ads2 = await abre('mp', 'no_ads_bundle', e); paga(ads2.id); await entrega(ads2.id); ok('nem comprando Sem Anúncios de novo', (await cupomDe(e)) === 'used'); ok('conferir o passe de novo continua valendo', (await chama('verify-purchase', { aparelho: A1, session_id: c3.id })).d.pago); ok('passe com cupom pelo e-mail', (await chama('verify-purchase', { aparelho: A2, email: e, codigo: await codigoPara(e, A2) })).d.pago);
    { const f = 'frauda@brejo.com', a = await abre('mp', 'no_ads_bundle', f); paga(a.id); await entrega(a.id); const x = await abre('mp', 'skin_dragao', f, true), y = O.get((await abre('mp', 'coins_2200', f, true)).id); Object.assign(O.get(x.id), { status: 'created' }); paga(x.id); paga(y.id); const r = await Promise.all([entrega(x.id), entrega(y.id)]); ok('dois descontos pagos à força: só um é aceito', r.filter((i) => i.como === 'pago').length === 1 && r.filter((i) => i.como === 'cupom').length === 1, r.map((i) => i.como)); }
    { const f = 'mp-passe@brejo.com', a = await abre('mp', 'no_ads_bundle', f); paga(a.id); await entrega(a.id); const x = await abre('mp', 'pass_complete', f, true); paga(x.id); ok('passe com cupom no Mercado Pago', valor(x.id) === 745 && (await chama('mercadopago/verify', { aparelho: A1, order_id: x.id })).d.pago && (await chama('mercadopago/verify', { aparelho: A2, email: f, codigo: await codigoPara(f, A2) })).d.pago); }

    // as moedas que vêm no Passe Completo
    ok('moedas do passe: o jogo mostra o que o servidor entrega', C.MOEDAS_DO_PASSE === PRODUTOS['passe-completo'].moedas && C.MOEDAS_DO_PASSE === 1400 && !PRODUTOS[C.PASSE_MOEDAS]);
    for (const onde of ['stripe', 'mp']) {
      const { id } = onde === 'mp' ? await abre('mp', 'pass_complete', 'moedas-passe@brejo.com') : { id: (await chama('create-checkout', { productId: 'pass_complete', moeda: 'BRL', aparelho: A1 })).d.url.split('/').at(-1) }; ok(`${onde}: passe sem pagar não dá moeda`, !(await entrega(id)).recibo); paga(id);
      const a = await entrega(id, A1), b = await entrega(id, A2), c = await entrega(id, A1); ok(`${onde}: passe pago dá 1400 moedas ao primeiro aparelho`, a.como === 'pago' && a.produto === C.PASSE_MOEDAS && a.moedas === C.MOEDAS_DO_PASSE && !!a.recibo, a); ok(`${onde}: o segundo aparelho recebe só o passe`, b.como === 'passe' && !b.moedas && !b.recibo, b);
      const v = await chama(onde === 'mp' ? 'mercadopago/verify' : 'verify-purchase', { aparelho: A2, [onde === 'mp' ? 'order_id' : 'session_id']: id }); ok(`${onde}: e os capítulos abrem nele`, v.d.pago === true, v);
      ok(`${onde}: o mesmo aparelho pedindo de novo recebe a mesma compra`, c.como === 'pago' && c.compra === id && c.produto === a.produto, c);
      devolve(id); ok(`${onde}: passe devolvido tira as moedas de quem as recebeu`, (await chama('loja', { aparelho: A1, recibos: [a.recibo] })).d.itens[0].como === 'devolvido');
    }

    // JÁ COMPREI, devolução, aviso oficial e tipos trocados
    const sk = await abre('mp', 'skin_galinha', 'roupa@brejo.com'); paga(sk.id); const ts = String(Date.now()), assina = createHmac('sha256', 'segredo-mp').update(`id:${sk.id.toLowerCase()};request-id:r1;ts:${ts};`).digest('hex'); const w = await rede(`${URL0}/api/mercadopago/webhook?data.id=${sk.id}&type=order`, { method: 'POST', headers: { 'x-signature': `ts=${ts},v1=${assina}`, 'x-request-id': 'r1', 'content-type': 'application/json' }, body: '{}' });
    { const so = await chama('loja', { aparelho: A2, email: 'ROUPA@brejo.com' }); ok('JÁ COMPREI só com o e-mail não traz nada: pede o código', so.s === 401 && so.d.erro === 'pede_codigo' && !so.d.itens, so);
      for (const [rota, mais] of [['verify-purchase', {}], ['mercadopago/verify', {}]]) { const r = await chama(rota, { aparelho: A2, email: 'roupa@brejo.com', ...mais }); ok(`${rota}: só com o e-mail também pede o código`, r.s === 401 && r.d.erro === 'pede_codigo', r); }
      const c = await codigoPara('ROUPA@brejo.com', A2), t = carta('roupa@brejo.com')?.texto ?? ''; ok('o código chega por e-mail, com o texto das compras', /^\d{6}$/.test(c ?? '') && /compras/.test(t) && !/save na nuvem/.test(t), t);
      ok('código de outro aparelho não serve', (await chama('loja', { aparelho: A1, email: 'roupa@brejo.com', codigo: c })).s === 403);
      ok('código errado não serve', (await chama('loja', { aparelho: A2, email: 'roupa@brejo.com', codigo: c === '000000' ? '111111' : '000000' })).d.erro === 'codigo');
      const r = await chama('loja', { aparelho: A2, email: 'ROUPA@brejo.com', codigo: c }); ok('o aviso do pagamento já basta para o JÁ COMPREI achar a roupa (com o código)', w.status === 200 && r.d.itens?.[0]?.recibo, r);
      ok('depois do código, este aparelho segue liberado uns minutos (o passe pergunta às duas lojas)', (await chama('mercadopago/verify', { aparelho: A2, email: 'roupa@brejo.com' })).s === 200 && (await chama('verify-purchase', { aparelho: A2, email: 'roupa@brejo.com' })).s === 200);
      ok('outro aparelho continua precisando do código', (await chama('loja', { aparelho: A1, email: 'roupa@brejo.com' })).d.erro === 'pede_codigo'); } for (const k of ['c', 'd']) await entrega(sk.id, `aparelho-${k.repeat(16)}`); ok('a mesma roupa em 3 aparelhos, não em 4', (await entrega(sk.id, 'aparelho-eeeeeeeeeeeeeeee')).como === 'limite');
    const rec = (await entrega(sk.id, A2)).recibo; ok('compra de roupa não abre capítulo', !(await chama('mercadopago/verify', { aparelho: A2, order_id: sk.id })).d.pago && !(await chama('mercadopago/verify', { aparelho: A2, token: rec })).d.pago); ok('o recibo não leva e-mail', !/roupa@|brejo/i.test(Buffer.from(rec.split('.')[1], 'base64url').toString()));
    devolve(sk.id); ok('devolvida: a conferência do dia conta', (await chama('loja', { aparelho: A2, recibos: [rec] })).d.itens[0].como === 'devolvido'); const a3 = await abre('mp', 'no_ads_bundle', 'volta@brejo.com'); paga(a3.id); await entrega(a3.id); devolve(a3.id); await entrega(a3.id); ok('Sem Anúncios devolvido antes do uso: o cupom cai', (await cupomDe('volta@brejo.com')) === 'revoked' && (await abre('mp', 'coins_650', 'volta@brejo.com', true)).d.erro === 'cupom');
    ok('VIP sem código não leva o passe', (await chama('verify-purchase', { aparelho: A1, email: 'vip@brejo.com' })).d.erro === 'pede_codigo'); ok('VIP continua com o passe (com o código)', (await chama('verify-purchase', { aparelho: A1, email: 'vip@brejo.com', codigo: await codigoPara('vip@brejo.com', A1) })).d.fullGameUnlocked === true); const chaves = await CAD.comando('KEYS', '*'); ok('nenhum e-mail aberto no caderno', !chaves.some((k) => k.includes('@')) && chaves.some((k) => k.includes('redeemed:tx:')));
  },
  async jogo() {
    if (!(await readFile(`${raiz}/dist/js/main.js`, 'utf8')).includes(chavePublica().x)) { ok('o dist tem a chave destes testes', false); return; }
    const nav = await chromium.launch(), SAVE = { fase: 'fim', final: true, tutFeito: 2, moedas: 137, vistos: { vale: true, casaDica: true, dicaSelo: true, rolou: 9 }, c2: { fase: 'fim' } };
    const c = await nav.newContext({ viewport: { width: 844, height: 390 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) erros.push(m.text()); });
    for (const h of ['https://checkout.stripe.com/**', 'https://www.mercadopago.com.br/**']) await c.route(h, (r) => r.fulfill({ contentType: 'text/html', body: 'pagamento' }));
    await p.addInitScript((d) => { if (!localStorage.getItem('ja')) { localStorage.setItem('ja', 1); localStorage.setItem('correio-do-brejo-v2', JSON.stringify(d)); } }, SAVE);
    const abreJogo = async (b = '/') => { await p.goto(URL0 + b); await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 80000, polling: 200 }); };
    const B = (rot) => p.locator(`[role=dialog] button[aria-label^="${rot}"]`), tem = (rot, ms = 15000) => B(rot).first().waitFor({ state: 'attached', timeout: ms }).then(() => true, () => false), toca = async (rot) => { ok(`botão ${rot}`, await tem(rot)); await B(rot).first().evaluate((b) => b.click()); }, foto = async (k) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/${k}.png` }); } };
    // o que foi comprado chega pela volta da página de pagamento, sem depender de nada escrito no endereço
    const aparelho = async () => { await p.waitForTimeout(300); return pedidos.at(-1)[1].aparelho; };
    const volta = async (produto) => { const x = await abre('mp', produto, 'jogo@brejo.com'); paga(x.id); await abreJogo(`/?loja=1&mp=aprovado&order_id=${x.id}`); const v = await tem('VOLTAR AO JOGO'); await foto(`volta-${produto}`); const a = await aparelho(); await toca('VOLTAR AO JOGO'); return { v, a, id: x.id, url: p.url() }; };
    const r1 = await volta('coins_650'); ok('moedas: a tela confirma e o endereço fica limpo', r1.v && !/loja|mp=|order/.test(r1.url), r1); const lac = () => p.evaluate(() => localStorage.getItem('croacxpress-loja')); const antes = await lac(); ok('o recibo fica guardado, lacrado', /^B3\./.test(antes));
    await abreJogo(`/?loja=1&mp=aprovado&order_id=${r1.id}`); await tem('VOLTAR AO JOGO'); await foto('repetida'); await toca('VOLTAR AO JOGO');
    // o passe: abre os capítulos e soma as moedas dele uma vez só, no jogo de verdade
    const doPasse = () => pedidos.filter(([r, q]) => r === 'loja' && q.compra).length;
    const ps = await abre('mp', 'pass_complete', 'jogo@brejo.com'); paga(ps.id); const pediu = doPasse(); await abreJogo(`/?mp=aprovado&order_id=${ps.id}`); ok('passe pago: a festa abre', await tem('VAMOS ENTREGAR')); await p.waitForTimeout(900); ok('e o jogo pede as moedas dele uma vez', doPasse() === pediu + 1, doPasse() - pediu); await toca('VAMOS ENTREGAR'); await foto('passe-moedas');
    await abreJogo('/'); await p.waitForTimeout(1500); ok('abrir de novo não pede as moedas outra vez', doPasse() === pediu + 1, doPasse() - pediu);
    // quem comprou antes desta versão (as moedas nunca foram pedidas): elas chegam sozinhas na próxima abertura, uma vez
    { const c2 = await nav.newContext({ viewport: { width: 844, height: 390 }, locale: 'pt-BR' }), q = await c2.newPage(), abre2 = async (b) => { await q.goto(URL0 + b); await q.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 80000, polling: 200 }); await q.waitForTimeout(1500); }, velha = '**/api/loja';
      const pv = await abre('mp', 'pass_complete', 'antes@brejo.com'); paga(pv.id); await q.route(velha, (r) => r.abort()); await abre2(`/?mp=aprovado&order_id=${pv.id}`); await q.unroute(velha);
      const n = doPasse(); await abre2('/'); const um = doPasse(); ok('passe comprado antes: ao abrir o jogo as moedas são pedidas', um === n + 1 && pedidos.findLast(([r, x]) => r === 'loja' && x.compra)[1].compra === pv.id, um - n); await foto('passe-antes'); await abre2('/'); ok('e só dessa vez', doPasse() === um, doPasse() - um);
      // devolvido: dois dias depois a conferência do dia percebe e o aviso diz o nome do que foi devolvido
      devolve(pv.id); await q.addInitScript(() => { const agora = Date.now.bind(Date); Date.now = () => agora() + 2 * 864e5; let I, tr; window.__lidos = []; Object.defineProperty(window, '__idioma', { get: () => I, set: (v) => { I = v; Object.defineProperty(v, 'tr', { get: () => (s) => { if (/DEVOLVIDA/.test(s)) window.__lidos.push(s); return tr(s); }, set: (f) => { tr = f; } }); } }); });
      await abre2('/'); await q.waitForTimeout(5000); await q.mouse.click(600, 227); await q.waitForFunction(() => window.__lidos?.length, null, { timeout: 20000, polling: 200 }).catch(() => {}); const lidos = await q.evaluate(() => window.__lidos ?? []); if (FOTOS) { await q.waitForTimeout(2600); await q.screenshot({ path: `${FOTOS}/passe-devolvido.png` }); }; ok('passe devolvido: o aviso diz o nome dele', lidos.some((s) => s === 'COMPRA DEVOLVIDA: PASSE COMPLETO'), lidos); await c2.close(); }
    await volta('no_ads_bundle'); await volta('skin_galinha'); ok('sem erros no jogo', !erros.length, erros.slice(0, 3)); await nav.close();
  },
};
for (const q of quais.split(',')) { console.log(`── ${q}`); await T[q](); }
console.error = erroReal; srv.close(); CAD.fechar(); console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
