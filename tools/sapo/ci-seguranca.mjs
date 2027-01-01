// Revisor de segurança da revisão automática (sem IA, sem chave paga). Roda em cada PR, ver .github/workflows/revisao.yml.
//   node tools/sapo/ci-seguranca.mjs [--base=origin/main] [--relatorio=arquivo.md]
// Precisa do dist/ pronto (npm run build) para conferir o que vai para o navegador.
// Confere: chave ou segredo no código e no jogo publicado; avisos da Stripe e do Mercado Pago recusados sem assinatura
// certa; /api/painel fechado sem a chave; no máximo 12 funções em api/ (o limite da Vercel grátis) e todo endereço público atendido; CSP e cabeçalhos de segurança do vercel.json não afrouxados em relação à base;
// dependências com falha conhecida (npm audit); e lista os arquivos sensíveis que o PR mexeu.
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ENDERECOS, MAXIMO, arquivoDe, funcoes, rotaDeVerdade } from './rotas.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const BASE = arg('base', 'origin/main'), RELATORIO = arg('relatorio'), RAIZ = new URL('../..', import.meta.url).pathname;
const git = (...a) => { try { return execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }); } catch { return null; } };
const res = []; const ok = (grupo, nome, v, d = '', grave = true) => { res.push({ grupo, nome, ok: !!v, d: v ? '' : String(d), grave }); console.log(v ? 'ok    ' : grave ? 'FALHOU' : 'aviso ', `[${grupo}]`, nome, v ? '' : d); };

// ── 1. chaves e segredos ──
const PADROES = [
  ['chave secreta da Stripe', /\b(sk|rk)_(live|test)_[0-9a-zA-Z]{16,}/g], ['segredo de webhook da Stripe', /\bwhsec_[0-9a-zA-Z]{16,}/g],
  ['token do Mercado Pago', /\b(APP_USR|TEST)-\d{6,}-\d{6}-[0-9a-f]{20,}-\d{5,}/g], ['token do GitHub', /\b(ghp|gho|ghs|ghu)_[0-9A-Za-z]{30,}|\bgithub_pat_[0-9A-Za-z_]{40,}/g],
  ['chave da AWS', /\bAKIA[0-9A-Z]{16}\b/g], ['chave do Resend', /\bre_[0-9A-Za-z]{8,}_[0-9A-Za-z]{16,}/g], ['token do Slack', /\bxox[abpors]-[0-9A-Za-z-]{10,}/g],
  ['chave privada', /-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/g], ['token da Vercel', /\bvercel_[0-9A-Za-z]{24,}\b/gi],
  ['segredo colado no código', /\b(STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|MERCADOPAGO_ACCESS_TOKEN|MERCADOPAGO_WEBHOOK_SECRET|PAINEL_SEGREDO|PASSE_SEGREDO|SMTP_PASS|RESEND_API_KEY|KV_REST_API_TOKEN|UPSTASH_REDIS_REST_TOKEN)\s*[:=]\s*['"][^'"\s]{12,}['"]/g],
];
const FALSOS = /mentira|trocad|teste_ci|_ci_|-ci-|exemplo|_x{6,}|_0{6,}/i;   // os valores de mentira dos testes (sk_test_de_mentira e parecidos)
const BINARIO = /\.(png|jpe?g|gif|webp|glb|bin|mp3|ogg|wav|m4a|zip|woff2?|ico)$/i;
const rastreados = (git('ls-files') ?? '').split('\n').filter((f) => f && !BINARIO.test(f) && existsSync(join(RAIZ, f)));
const achados = [];
const varrer = (rel, texto) => { for (const [nome, re] of PADROES) for (const m of texto.matchAll(re)) if (!FALSOS.test(m[0])) achados.push(`${rel}: ${nome} (${m[0].slice(0, 8)}…)`); };
for (const f of rastreados) { const c = join(RAIZ, f); if (statSync(c).size < 4 << 20) varrer(f, readFileSync(c, 'utf8')); }
ok('segredos', 'nenhuma chave ou senha no código do repositório', !achados.length, achados.slice(0, 8).join('; '));
const envs = rastreados.filter((f) => /(^|\/)\.env(\.|$)|\.pem$|\.p12$|id_rsa/.test(f));
ok('segredos', 'nenhum arquivo .env ou de chave no repositório', !envs.length, envs.join(', '));

const DIST = join(RAIZ, 'dist');
if (existsSync(DIST)) {
  const lista = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lista(join(d, e.name)) : [join(d, e.name)]));
  const arquivos = lista(DIST).filter((f) => !BINARIO.test(f)), achadosD = [], nomes = [];
  const SEGREDOS_SERVIDOR = /\b(STRIPE_SECRET_KEY|STRIPE_WEBHOOK_SECRET|MERCADOPAGO_ACCESS_TOKEN|MERCADOPAGO_WEBHOOK_SECRET|PAINEL_SEGREDO|PASSE_SEGREDO|VIP_EMAILS|SMTP_PASS|SMTP_USER|RESEND_API_KEY|KV_REST_API_TOKEN|UPSTASH_REDIS_REST_TOKEN)\b/;
  for (const f of arquivos) { const t = readFileSync(f, 'utf8'), rel = f.slice(RAIZ.length); const n0 = achados.length; varrer(rel, t); achadosD.push(...achados.splice(n0)); if (SEGREDOS_SERVIDOR.test(t)) nomes.push(`${rel}: ${t.match(SEGREDOS_SERVIDOR)[0]}`); if (/process\.env\b/.test(t)) nomes.push(`${rel}: process.env`); }
  ok('segredos', 'o jogo publicado (dist) não leva chave nem senha', !achadosD.length, achadosD.slice(0, 8).join('; '));
  ok('segredos', 'o jogo publicado não cita variável secreta do servidor', !nomes.length, nomes.slice(0, 8).join('; '));
  const mapas = arquivos.filter((f) => f.endsWith('.map'));
  ok('segredos', 'sem source map no jogo publicado', !mapas.length, mapas.map((f) => f.slice(RAIZ.length)).join(', '));
} else ok('segredos', 'dist/ existe (rode npm run build antes)', false, 'sem dist/');

// ── 2. rotas do servidor: assinatura e chave, testadas de verdade ──
for (const k of Object.keys(process.env)) if (/^(KV_|STORAGE_|UPSTASH_|STRIPE_|MERCADOPAGO_|PAINEL_|SMTP_|RESEND_)/.test(k)) delete process.env[k];   // sem caderno nem chave de verdade
const redeReal = globalThis.fetch; let pediuRede = [];
globalThis.fetch = async (u) => { pediuRede.push(String(u)); return new Response('{"error":{}}', { status: 404 }); };
const pede = (rota, { metodo = 'POST', corpo = '{}', cab = {} } = {}) => new Request(`https://croacxpress.com.br${rota}`, { method: metodo, body: metodo === 'GET' ? undefined : corpo, headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 250)}`, ...cab } });
const ler = async (r) => ({ status: r.status, erro: (await r.json().catch(() => ({}))).erro });
try {
  const S = await import(join(RAIZ, 'api/stripe/webhook.js')), seg = 'whsec_teste_ci_' + 'a'.repeat(24), corpo = JSON.stringify({ id: 'evt_teste', type: 'checkout.session.completed', data: { object: { id: 'cs_test_x' } } });
  process.env.STRIPE_WEBHOOK_SECRET = seg; const t = Math.floor(Date.now() / 1000), assina = (tt, s = seg) => `t=${tt},v1=${createHmac('sha256', s).update(`${tt}.${corpo}`).digest('hex')}`;
  let r = await ler(await S.POST(pede('/api/stripe/webhook', { corpo })));
  ok('pagamentos', 'Stripe: aviso sem assinatura é recusado', r.status >= 400 && r.erro === 'assinatura', JSON.stringify(r));
  r = await ler(await S.POST(pede('/api/stripe/webhook', { corpo, cab: { 'stripe-signature': assina(t, 'whsec_outro_' + 'b'.repeat(24)) } })));
  ok('pagamentos', 'Stripe: assinatura com o segredo errado é recusada', r.status >= 400 && r.erro === 'assinatura', JSON.stringify(r));
  r = await ler(await S.POST(pede('/api/stripe/webhook', { corpo, cab: { 'stripe-signature': assina(t - 3600) } })));
  ok('pagamentos', 'Stripe: aviso velho (repetido) é recusado', r.status >= 400 && r.erro === 'assinatura', JSON.stringify(r));
  r = await ler(await S.POST(pede('/api/stripe/webhook', { corpo, cab: { 'stripe-signature': assina(t) } })));
  ok('pagamentos', 'Stripe: aviso com a assinatura certa passa da porta', r.erro !== 'assinatura', JSON.stringify(r));
  delete process.env.STRIPE_WEBHOOK_SECRET;
  r = await ler(await S.POST(pede('/api/stripe/webhook', { corpo, cab: { 'stripe-signature': assina(t) } })));
  ok('pagamentos', 'Stripe: sem o segredo cadastrado, o aviso não entra', r.status >= 400, JSON.stringify(r));
} catch (e) { ok('pagamentos', 'Stripe: rota do aviso carrega', false, e.message); }
try {
  const M = await import(join(RAIZ, 'api/mercadopago/webhook.js')), seg = 'segredo-ci-' + 'c'.repeat(24), id = 'ORD01ABCDEFGHJKMNPQRSTVWXYZ', pedido = 'req-123';
  process.env.MERCADOPAGO_WEBHOOK_SECRET = seg; const ts = String(Date.now()), assina = (s = seg) => `ts=${ts},v1=${createHmac('sha256', s).update(`id:${id.toLowerCase()};request-id:${pedido};ts:${ts};`).digest('hex')}`;
  const rota = `/api/mercadopago/webhook?data.id=${id}&type=order`;
  let r = await ler(await M.POST(pede(rota, { cab: { 'x-request-id': pedido } })));
  ok('pagamentos', 'Mercado Pago: aviso sem assinatura é recusado', r.status >= 400 && r.erro === 'assinatura', JSON.stringify(r));
  r = await ler(await M.POST(pede(rota, { cab: { 'x-request-id': pedido, 'x-signature': assina('segredo-errado-' + 'd'.repeat(20)) } })));
  ok('pagamentos', 'Mercado Pago: assinatura com o segredo errado é recusada', r.status >= 400 && r.erro === 'assinatura', JSON.stringify(r));
  r = await ler(await M.POST(pede(rota, { cab: { 'x-request-id': pedido, 'x-signature': assina() } })));
  ok('pagamentos', 'Mercado Pago: aviso com a assinatura certa passa da porta', r.erro !== 'assinatura', JSON.stringify(r));
  delete process.env.MERCADOPAGO_WEBHOOK_SECRET;
} catch (e) { ok('pagamentos', 'Mercado Pago: rota do aviso carrega', false, e.message); }
try {
  const P = await import(join(RAIZ, 'api/painel.js')), chave = 'frase-do-painel-ci-' + 'e'.repeat(16), get = (q = '', cab = {}) => P.GET(pede(`/api/painel${q}`, { metodo: 'GET', cab }));
  let r = await ler(await get('?chave=qualquer'));
  ok('painel', 'sem PAINEL_SEGREDO na Vercel o painel fica fechado', r.status === 503, JSON.stringify(r));
  process.env.PAINEL_SEGREDO = chave;
  r = await ler(await get()); ok('painel', 'sem a chave: recusado', r.status === 401, JSON.stringify(r));
  r = await ler(await get('?chave=errada')); ok('painel', 'chave errada: recusado', r.status === 401, JSON.stringify(r));
  r = await ler(await get('', { authorization: 'Bearer errada' })); ok('painel', 'chave errada no cabeçalho: recusado', r.status === 401, JSON.stringify(r));
  r = await ler(await get(`?chave=${chave}`)); ok('painel', 'chave certa passa da porta', r.status !== 401, JSON.stringify(r));
  delete process.env.PAINEL_SEGREDO;
} catch (e) { ok('painel', 'rota do painel carrega', false, e.message); }
// o plano grátis da Vercel recusa a publicação inteira com mais de 12 funções; só se descobria ao publicar
{
  const L = funcoes(), sem = [], METODOS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
  ok('funções', `no máximo ${MAXIMO} funções em api/ (são ${L.length})`, L.length <= MAXIMO, `são ${L.length}: ${L.join(', ')}. Junte rotas numa área, como api/area-jogo.js`);
  for (const [r, m] of Object.entries(ENDERECOS)) { try { const M = await rotaDeVerdade(r), tem = METODOS.filter((k) => typeof M[k] === 'function').join(' '); if (tem !== m) sem.push(`/api/${r} atende "${tem}", deveria ser "${m}"`); } catch (e) { sem.push(e.message); } }
  ok('funções', 'todo endereço público de api/ continua atendido, com os mesmos métodos', !sem.length, sem.join('; '));
  // pela URL de fora e pela que vercel.json escreve, a rota certa responde: cada uma reclama do próprio jeito de um pedido vazio
  const errada = [], V = JSON.parse(readFileSync(join(RAIZ, 'vercel.json'), 'utf8')).rewrites.filter((x) => x.source.startsWith('/api/'));
  for (const x of V) { const r = x.source.slice(5); if (!arquivoDe(r)) { errada.push(`${x.source}: sem destino`); continue; }
    const M = await rotaDeVerdade(r); for (const u of [x.source, x.destination]) if (M.rotaDe?.(`https://croacxpress.com.br${u}`) !== r) errada.push(`${u} não cai em ${r}`);
    const D = await import(join(RAIZ, `api/_rotas/${r}.js`)), diz = async (f, u) => { const q = await f(pede(u, { cab: { host: 'croacxpress.com.br' } })); return `${q.status} ${await q.text()}`; };
    const certo = await diz(D.POST, x.source); for (const u of [x.source, x.destination]) { const veio = await diz(M.POST, u); if (veio !== certo) errada.push(`${u}: ${veio}, deveria ser ${certo}`); } }
  ok('funções', 'o roteador entrega cada endereço à rota dele', !errada.length, errada.join('; '));
  if (existsSync(join(RAIZ, 'api/area-jogo.js'))) { const A = await rotaDeVerdade('area-jogo'), ruins = []; for (const u of ['/api/area-jogo', '/api/area-jogo?rota=painel', '/api/area-jogo?rota=constructor', '/api/area-jogo?rota=../_vip', '/api/nada', '/api/nada?rota=erro']) { const q = await A.POST(pede(u)); if (q.status !== 404) ruins.push(`${u}: ${q.status}`); } ok('funções', 'endereço fora da lista do roteador: 404', !ruins.length, ruins.join('; ')); }
}
globalThis.fetch = redeReal;
const fora = pediuRede.filter((u) => !/^https:\/\/(api\.stripe\.com|api\.mercadopago\.com)\//.test(u));
ok('pagamentos', 'as rotas não chamaram nenhum site estranho', !fora.length, fora.slice(0, 4).join(', '));

// ── 3. CSP e cabeçalhos ──
const lerCab = (texto) => { try { return Object.fromEntries(JSON.parse(texto).headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value])); } catch { return null; } };
const fontes = (csp) => Object.fromEntries((csp ?? '').split(';').map((s) => s.trim().split(/\s+/)).filter((p) => p[0]).map(([d, ...v]) => [d, v]));
const agora = lerCab(readFileSync(join(RAIZ, 'vercel.json'), 'utf8'));
if (!agora) ok('csp', 'vercel.json com cabeçalhos legíveis', false, 'não achei os cabeçalhos de /(.*)');
else {
  const C = fontes(agora['Content-Security-Policy']), proibido = [];
  for (const [d, v] of Object.entries(C)) { if (v.includes("'unsafe-eval'")) proibido.push(`${d} 'unsafe-eval'`); if (/^(script|default)-src$/.test(d) && v.includes("'unsafe-inline'")) proibido.push(`${d} 'unsafe-inline'`); if (v.some((x) => x === '*' || x === 'http:' || x === 'https:' || x === 'data:' && /script/.test(d))) proibido.push(`${d} aberto demais (${v.filter((x) => ['*', 'http:', 'https:', 'data:'].includes(x)).join(' ')})`); }
  ok('csp', 'CSP sem unsafe-eval, unsafe-inline em script, nem curinga', !proibido.length, proibido.join('; '));
  const fixos = { 'default-src': "'none'", 'object-src': "'none'", 'base-uri': "'none'", 'frame-ancestors': "'none'", 'form-action': "'none'" };
  const mudou = Object.entries(fixos).filter(([d, v]) => (C[d] ?? []).join(' ') !== v).map(([d, v]) => `${d} deveria ser ${v}, está "${(C[d] ?? ['(sumiu)']).join(' ')}"`);
  ok('csp', 'travas da CSP no lugar (default, object, base, frame-ancestors, form-action)', !mudou.length, mudou.join('; '));
  const OBRIG = { 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Opener-Policy': 'same-origin' };
  const faltam = [...Object.entries(OBRIG).filter(([k, v]) => agora[k] !== v).map(([k]) => k), ...['Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security'].filter((k) => !agora[k])];
  ok('csp', 'cabeçalhos de segurança presentes', !faltam.length, faltam.join(', '));
  const base = git('show', `${BASE}:vercel.json`), antes = base && lerCab(base);
  if (antes) {
    const A = fontes(antes['Content-Security-Policy']), novas = [];
    for (const [d, v] of Object.entries(C)) for (const x of v) if (!(A[d] ?? A['default-src'] ?? []).includes(x)) novas.push(`${d} ganhou ${x}`);
    ok('csp', `a CSP não ganhou permissão nova em relação a ${BASE}`, !novas.length, novas.join('; ') + '. Se foi de propósito, é só conferir e aprovar.');
    const tirados = Object.keys(antes).filter((k) => !(k in agora));
    ok('csp', `nenhum cabeçalho de segurança removido em relação a ${BASE}`, !tirados.length, tirados.join(', '));
  } else ok('csp', `comparar a CSP com ${BASE}`, false, 'não consegui ler o vercel.json da base', false);
}

// ── 4. dependências ──
{
  let j = null; try { j = JSON.parse(execFileSync('npm', ['audit', '--json'], { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch (e) { try { j = JSON.parse(e.stdout); } catch {} }
  const v = j?.metadata?.vulnerabilities;
  if (!v) ok('dependências', 'npm audit respondeu', false, 'não consegui consultar a lista de falhas conhecidas', false);
  else { const graves = (v.high ?? 0) + (v.critical ?? 0), nomes = Object.entries(j.vulnerabilities ?? {}).filter(([, x]) => /high|critical/.test(x.severity)).map(([n, x]) => `${n} (${x.severity})`);
    ok('dependências', 'nenhuma dependência com falha conhecida grave ou crítica', !graves, nomes.join(', '));
    ok('dependências', 'nenhuma falha conhecida média', !(v.moderate ?? 0), `${v.moderate} média(s)`, false); }
}

// ── 5. o que o PR mexeu de sensível ──
const mexidos = (git('diff', '--name-only', `${BASE}...HEAD`) ?? '').split('\n').filter(Boolean);
const SENSIVEL = /^(api\/|vercel\.json$|package(-lock)?\.json$|js\/(integridade|trava|legal|loja|catalogo|economia|recibos|nuvem|metrica)\.js$|src\/config\/|construir(-partes)?\.mjs$|sw\.js$|\.github\/)/;
const sens = mexidos.filter((f) => SENSIVEL.test(f));

const falhas = res.filter((x) => !x.ok && x.grave), avisos = res.filter((x) => !x.ok && !x.grave);
console.log(falhas.length ? `${falhas.length} FALHA(S)` : 'TUDO CERTO', avisos.length ? `(${avisos.length} aviso(s))` : '');
if (RELATORIO) {
  const grupos = [...new Set(res.map((x) => x.grupo))], NOME = { segredos: 'Chaves e senhas', pagamentos: 'Avisos de pagamento (Stripe e Mercado Pago)', painel: 'Painel de números', 'funções': 'Funções da Vercel (limite do plano grátis)', csp: 'CSP e cabeçalhos', 'dependências': 'Dependências' };
  const linhas = [`### Revisor de segurança: ${falhas.length ? `❌ ${falhas.length} problema(s)` : '✅ nada grave'}${avisos.length ? `, ${avisos.length} aviso(s)` : ''}`, ''];
  for (const g of grupos) { const l = res.filter((x) => x.grupo === g), ruins = l.filter((x) => !x.ok); linhas.push(`- ${ruins.length ? (ruins.some((x) => x.grave) ? '❌' : '⚠️') : '✅'} **${NOME[g] ?? g}:** ${ruins.length ? ruins.map((x) => `${x.nome}. ${x.d.replace(/\n/g, ' ').slice(0, 300)}`).join(' / ') : `${l.length} conferência(s) ok`}`); }
  linhas.push('', sens.length ? `Arquivos sensíveis mexidos neste PR (vale um olhar com calma): ${sens.map((f) => `\`${f}\``).join(', ')}` : 'Este PR não mexe em arquivo sensível (pagamento, servidor, CSP, save, trava).', '');
  await writeFile(RELATORIO, linhas.join('\n'));
}
process.exit(falhas.length ? 1 : 0);
