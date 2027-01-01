// O save na nuvem: a rota de verdade (api/_rotas/save-nuvem.js) num Redis de verdade, com e-mail falso, e o jogo pronto (sapo/dist) usando tudo.
//   STRIPE_SECRET_KEY=sk_test_de_mentira npm --prefix sapo run build && node tools/sapo/testar-nuvem.mjs [partes: api,formato,jogo,espelho,links] [pasta das fotos]
import { rotaDeVerdade } from './rotas.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { abrir } from './bancada.mjs';
import { ligarCaderno, ligarCorreio } from './caderno-de-verdade.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [quais = 'api,formato,jogo,espelho,links', FOTOS] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };

process.env.STRIPE_SECRET_KEY = 'sk_test_de_mentira'; process.env.STORAGE_KV_REST_API_URL = 'https://caderno.test'; process.env.STORAGE_KV_REST_API_TOKEN = 'token-de-mentira'; for (const k of ['SMTP_USER', 'SMTP_PASS', 'RESEND_API_KEY', 'RESEND_FROM']) delete process.env[k];
const CAD = await ligarCaderno(), COR = await ligarCorreio(), rede = globalThis.fetch, resend = [];
globalThis.fetch = async (u, o) => { u = String(u); if (u === 'https://caderno.test') return CAD.atende(o); if (u === 'https://api.resend.com/emails') { resend.push(JSON.parse(o.body)); return new Response('{}'); } if (u.startsWith('https://')) throw new Error('fora'); return rede(u, o); };
const ligaCorreio = () => Object.assign(process.env, { SMTP_USER: 'brejo', SMTP_PASS: 'x', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(COR.porta), SMTP_FROM: 'correio@brejo.test' });
const { POST, GET } = await rotaDeVerdade('save-nuvem'), PRECO = await import('../../sapo/api/create-checkout.js'), { CAMPOS, defeito, emailLimpo, resumoDe } = await import('../../sapo/src/nuvem/formato.js');
console.error = () => {};   // os avisos do servidor são esperados aqui

const cab = Object.fromEntries(JSON.parse(await readFile(`${raiz}/vercel.json`, 'utf8')).headers[0].headers.map((h) => [h.key, h.value])); cab['Content-Security-Policy'] = cab['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg' }; let ip = 0;
const srv = http.createServer(async (q, s) => {
  const u = new URL(q.url, `http://${q.headers.host}`);
  if (u.pathname.startsWith('/api/')) {
    const p = []; for await (const c of q) p.push(c); const f = u.pathname === '/api/save-nuvem' ? { POST, GET }[q.method] : u.pathname === '/api/create-checkout' ? PRECO[q.method] : null;
    const r = f ? await f(new Request(u, { method: q.method, headers: { 'x-forwarded-for': `10.9.${ip >> 8}.${++ip & 255}`, ...q.headers }, body: p.length ? Buffer.concat(p) : undefined })) : new Response('{}', { status: 405 });
    s.writeHead(r.status, { ...cab, ...Object.fromEntries(r.headers) }); s.end(await r.text()); return;
  }
  if (u.pathname === '/em-branco') { s.writeHead(200, { 'content-type': 'text/html' }); s.end('<p>'); return; }
  try { const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1), b = await readFile(join(raiz, 'dist', f)); s.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream', ...cab }); s.end(b); } catch { s.writeHead(404); s.end(); }
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}`;

/** um aparelho: guarda o próprio cookie */
const aparelho = (id) => { const A = { id: `aparelho-${id}`.padEnd(24, '0'), biscoito: '', cru: '' };
  A.pede = async (acao, mais = {}, h = {}) => { const r = await rede(`${URL0}/api/save-nuvem`, { method: 'POST', headers: { 'content-type': 'application/json', ...(A.biscoito && { cookie: A.biscoito }), 'x-forwarded-for': `10.1.${ip >> 8}.${++ip & 255}`, ...h }, body: JSON.stringify({ acao, aparelho: A.id, ...mais }) }), c = r.headers.get('set-cookie'); if (c) { A.cru = c; A.biscoito = c.split(';')[0]; } return { s: r.status, d: await r.json() }; };
  A.entra = async (email) => { await A.pede('codigo', { email }); return A.pede('entrar', { email, codigo: ultimo(email) }); }; return A; };
const ultimo = (email) => [...COR.cartas].reverse().find((c) => c.para === email.trim().toLowerCase())?.texto.match(/\b\d{6}\b/)?.[0];
const outroCodigo = (c) => String((Number(c) + 1) % 1e6).padStart(6, '0'), hash = (e) => createHash('sha256').update(e).digest('hex');
const SALVO = { fase: 'fim', final: true, tutFeito: 2, moedas: 137, vistos: { vale: true, casaDica: true, dicaSelo: true, rolou: 9 }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'] } };
const nav = /jogo|espelho|links/.test(quais) ? await chromium.launch() : null;

async function jogo({ tela = { viewport: { width: 844, height: 390 } }, salvo = SALVO } = {}) {
  const c = await nav.newContext({ ...tela, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' }), p = await c.newPage(), erros = [], { width: L, height: A } = tela.viewport; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) erros.push(m.text()); });
  await p.addInitScript((d) => { if (!localStorage.getItem('ja')) { localStorage.setItem('ja', '1'); if (d) localStorage.setItem('correio-do-brejo-v2', JSON.stringify(d)); } }, salvo);
  const pronto = async () => { await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 80000, polling: 200 }); await p.waitForTimeout(1200); }, abre = async () => { await p.goto(URL0); await pronto(); }; await abre();
  const B = (rot) => p.locator(`[role=dialog] button[aria-label^="${rot}"]`), tem = (rot, ms = 9000) => B(rot).first().waitFor({ state: 'attached', timeout: ms }).then(() => true, () => false), toca = async (rot) => { await tem(rot); await B(rot).first().evaluate((b) => b.click()); };
  /** toque num ponto da tela deitada de 844 × 390, também com o celular em pé */
  const bate = async ([x, y]) => { const pt = L > A ? [x / 844 * L, y / 390 * A] : [L - y / 390 * L, x / 844 * A]; if (tela.hasTouch) await p.touchscreen.tap(...pt); else await p.mouse.click(...pt); };
  return { p, c, erros, abre, pronto, tem, toca, bate, foto: async (n) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } }, fim: () => c.close() };
}
const NUVEM = [645, 320], PASSE = [560, 278], EM_PE = { NUVEM: [649, 290], PASSE: [550, 257] };   // no celular em pé, de tela mais fina, o menu fica menor
const esperaCarta = async (n) => { for (let k = 0; k < 60 && COR.cartas.length <= n; k++) await new Promise((r) => setTimeout(r, 100)); };
async function entrarNaTela(j, email) { const n = COR.cartas.length, c = j.p.locator('[role=dialog] input'), escreve = async (rot, v, vai) => { if (!(await c.isVisible())) await j.toca(rot); await c.fill(v); await j.toca(vai); }; await escreve('Seu e-mail', email, 'RECEBER CÓDIGO'); await esperaCarta(n); await j.tem('CONFIRMAR'); await escreve('Código', ultimo(email), 'CONFIRMAR'); return j.tem('SALVAR NA NUVEM AGORA'); }

const T = {
  async api() {
    const a = aparelho('ana'), b = aparelho('bia'), ANA = 'ana@brejo.com', BIA = 'bia@brejo.com'; let r;
    r = await a.pede('estado'); ok('sem conta: estado diz que não entrou', r.s === 200 && !r.d.entrou && !r.d.correio && r.d.nuvem === null, r);
    ok('sem envio de e-mail configurado: 503 e nenhum código', (await a.pede('codigo', { email: ANA })).d.erro === 'sem_correio'); ligaCorreio();
    for (const acao of ['carregar', 'salvar', 'apagar']) ok(`${acao} sem sessão: 401`, (await a.pede(acao, { email: ANA, vista: null, dados: SALVO })).s === 401);
    a.biscoito = `croac-nuvem=${'A'.repeat(43)}`; ok('sessão inventada: 401', (await a.pede('carregar', { email: ANA })).s === 401); a.biscoito = '';

    r = await a.pede('codigo', { email: ' Ana@Brejo.com ' }); const c = ultimo(ANA); ok('o código chega por e-mail, e não na resposta', r.s === 200 && /^\d{6}$/.test(c) && !JSON.stringify(r.d).includes(c), r);
    { const carta = (e) => [...COR.cartas].reverse().find((x) => x.para === e), pt = carta(ANA), i = aparelho('ingles'), LIZ = 'liz@brejo.com'; ok('sem idioma no pedido, o e-mail vai em português', /Seu .{0,8}digo do CroacXpress/.test(pt.texto), pt.texto);
      r = await i.pede('codigo', { email: LIZ, idioma: 'en' }); ok('quem joga em inglês recebe em inglês', r.s === 200 && /Your CroacXpress code is \d{6}/.test(carta(LIZ).texto) && !/Digite no jogo/.test(carta(LIZ).texto), carta(LIZ)?.texto); ok('e o código do e-mail em inglês entra', (await i.pede('entrar', { email: LIZ, codigo: ultimo(LIZ) })).s === 200);
      await i.pede('codigo', { email: 'zoe@brejo.com', idioma: '<b>xx' }); ok('idioma estranho vira português', /Seu .{0,8}digo/.test(carta('zoe@brejo.com').texto)); await i.pede('entrar', { email: 'zoe@brejo.com', codigo: ultimo('zoe@brejo.com') }); }
    ok('código de outro aparelho não serve', (await b.pede('entrar', { email: ANA, codigo: c })).s === 403); ok('código de outro e-mail não serve', (await a.pede('entrar', { email: BIA, codigo: c })).s === 403);
    r = await a.pede('entrar', { email: ANA, codigo: c }); ok('código certo: entra', r.s === 200 && r.d.entrou, r); ok('o cookie não é lido pela página nem vai para outro site', /HttpOnly/.test(a.cru) && /SameSite=Strict/.test(a.cru) && !JSON.stringify(r.d).includes(a.biscoito.split('=')[1]));
    ok('o código só vale uma vez', (await a.pede('entrar', { email: ANA, codigo: c })).d.erro === 'vencido');

    r = await a.pede('carregar', { email: ANA }); ok('nuvem vazia: 404', r.s === 404 && r.d.erro === 'vazia'); r = await a.pede('salvar', { email: ANA, vista: null, dados: SALVO }); const v1 = r.d.nuvem?.versao; ok('salva, com data e resumo', r.s === 200 && r.d.nuvem.resumo.capitulo === 3 && r.d.nuvem.resumo.moedas === 137 && Math.abs(r.d.nuvem.updatedAt - Date.now()) < 5000, r);
    r = await a.pede('carregar', { email: ANA }); ok('restaura igual ao que salvou', JSON.stringify(r.d.dados) === JSON.stringify(SALVO));

    ok('a Bia entra com o e-mail dela', (await b.entra(BIA)).s === 200);
    for (const acao of ['carregar', 'salvar', 'apagar']) { r = await b.pede(acao, { email: ANA, vista: v1, dados: { ...SALVO, moedas: 1 } }); ok(`${acao} no e-mail de outra pessoa: 403, sem dados`, r.s === 403 && !r.d.dados && !r.d.nuvem, r); }
    ok('o save da Ana ficou como estava', (await a.pede('carregar', { email: ANA })).d.dados?.moedas === 137); ok('a Bia não vê save nenhum', (await b.pede('estado')).d.nuvem === null);

    r = await a.pede('salvar', { email: ANA, vista: null, dados: { ...SALVO, moedas: 5 } }); ok('quem não viu o save da nuvem não passa por cima: 409 com o resumo', r.s === 409 && r.d.erro === 'mudou' && r.d.nuvem.versao === v1, r);
    r = await Promise.all([1, 2, 3, 4].map((m) => a.pede('salvar', { email: ANA, vista: v1, dados: { ...SALVO, moedas: m } }))); ok('quatro ao mesmo tempo: só um grava', r.filter((q) => q.s === 200).length === 1 && r.filter((q) => q.s === 409).length === 3, r.map((q) => q.s)); const vista = (await a.pede('estado')).d.nuvem.versao, tenta = (dados) => a.pede('salvar', { email: ANA, vista, dados });
    let fundo = 1; for (let k = 0; k < 14; k++) fundo = { a: fundo };
    for (const [n, d] of [['o passe dentro do save', { ...SALVO, passe: { t: 'P2.x' } }], ['campo desconhecido', { ...SALVO, admin: true }], ['moedas impossíveis', { ...SALVO, moedas: 1e9 }], ['moedas negativas', { ...SALVO, moedas: -1 }], ['pulo além do máximo', { ...SALVO, nivelPulo: 9 }], ['fôlego além do máximo', { ...SALVO, up: { folego: 50 } }], ['lista no lugar do save', [1]], ['save sem fase', { moedas: 1 }], ['fundo demais', { ...SALVO, c2: fundo }], ['texto gigante', { ...SALVO, c2: { fase: 'x'.repeat(500) } }]]) ok(`recusa ${n}: 422`, (await tenta(d)).s === 422);
    ok('recusa __proto__', (await tenta({ ...SALVO, c2: JSON.parse('{"__proto__":{"a":1}}') })).s === 422);
    ok('recusa save maior que 64 KB', (await tenta({ ...SALVO, c2: { l: Array.from({ length: 300 }, () => 'y'.repeat(300)) } })).s === 413); ok('recusa corpo gigante', (await tenta({ ...SALVO, c2: { l: 'z'.repeat(200000) } })).s === 413);

    const e = aparelho('eva'), EVA = 'eva@brejo.com'; await e.pede('codigo', { email: EVA }); const ce = ultimo(EVA); r = []; for (let k = 0; k < 5; k++) r.push((await e.pede('entrar', { email: EVA, codigo: outroCodigo(ce) })).s); ok('cinco erros e o código certo já não entra', r.every((s) => s === 403) && (await e.pede('entrar', { email: EVA, codigo: ce })).d.erro === 'vencido', r);
    await e.pede('codigo', { email: EVA }); const velho = ultimo(EVA); await e.pede('codigo', { email: EVA }); ok('pedir outro código cancela o anterior', velho === ultimo(EVA) || (await e.pede('entrar', { email: EVA, codigo: velho })).s === 403);
    const kc = (await CAD.comando('KEYS', 'croac:local:codigo:*'))[0]; ok('o código vence em 10 minutos', Math.abs(await CAD.comando('TTL', kc) - 600) < 5); await CAD.comando('PEXPIRE', kc, 1); await new Promise((f) => setTimeout(f, 20)); ok('código vencido não entra', (await e.pede('entrar', { email: EVA, codigo: ultimo(EVA) })).d.erro === 'vencido');
    r = []; for (let k = 0; k < 4; k++) r.push((await e.pede('codigo', { email: EVA })).s); ok('no máximo 5 códigos por hora para um e-mail', r.join() === '200,200,429,429', r);
    r = []; for (let k = 0; k < 6; k++) r.push((await aparelho('f').pede('codigo', { email: `f${k}@brejo.com` }, { 'x-forwarded-for': '10.200.0.1' })).s); ok('o mesmo endereço de internet não dispara muitos', r.slice(0, 4).every((s) => s === 200) && r.slice(4).every((s) => s === 429), r);
    for (const t of ['ana@brejo.com,bia@brejo.com', 'ana@brejo.com\nBcc: x@y.com', 'a b@c.com', '<a@b.com>', 'ana', '', null, { a: 1 }]) ok(`e-mail torto recusado: ${JSON.stringify(t)}`, (await a.pede('codigo', { email: t })).s === 400);

    const D = [aparelho('d1'), aparelho('d2'), aparelho('d3')]; for (const d of D) await d.entra(ANA); ok('quarto aparelho entra e o mais antigo sai', (await a.pede('carregar', { email: ANA })).s === 401 && (await D[2].pede('carregar', { email: ANA })).s === 200 && (await D[0].pede('carregar', { email: ANA })).s === 200);
    await D[0].pede('sair'); ok('sair encerra só este aparelho', (await D[0].pede('carregar', { email: ANA })).s === 401 && (await D[1].pede('carregar', { email: ANA })).s === 200);
    ok('outro site não usa a rota', (await D[1].pede('carregar', { email: ANA }, { origin: 'https://copia.test' })).s === 403 && (await D[1].pede('estado', {}, { 'x-forwarded-host': 'copia.test' })).s === 403); ok('por GET, não', (await rede(`${URL0}/api/save-nuvem`)).status === 405); ok('ação inventada: 400', (await a.pede('constructor')).s === 400);

    const chaves = await CAD.comando('KEYS', '*'), tudo = []; for (const k of chaves) { const t = await CAD.comando('TYPE', k); tudo.push(k, JSON.stringify(t === 'hash' ? await CAD.comando('HGETALL', k) : t === 'zset' ? await CAD.comando('ZRANGE', k, 0, -1) : await CAD.comando('GET', k))); }
    ok('nenhum e-mail, código ou sessão aberta no caderno', !/brejo\.com/i.test(tudo.join('\n')) && !tudo.join('\n').includes(D[1].biscoito.split('=')[1])); ok('a chave é save:v1:<hash do e-mail>', chaves.includes(`croac:local:save:v1:${hash(ANA)}`)); ok('tudo no caderno tem prazo', (await Promise.all(chaves.map((k) => CAD.comando('TTL', k)))).every((t) => t !== -1));
    CAD.fora = true; r = []; for (const acao of ['estado', 'carregar', 'salvar', 'apagar']) r.push((await D[1].pede(acao, { email: ANA, vista: null, dados: SALVO })).s); r.push((await e.pede('codigo', { email: 'gil@brejo.com' })).s, (await e.pede('entrar', { email: EVA, codigo: '123456' })).s); CAD.fora = false; ok('caderno fora do ar: tudo fechado, 503', r.every((s) => s === 503), r);
    r = await D[1].pede('apagar', { email: ANA }); ok('apagar some com o save e com todas as sessões', r.s === 200 && !(await CAD.comando('EXISTS', `croac:local:save:v1:${hash(ANA)}`)) && (await D[2].pede('carregar', { email: ANA })).s === 401 && /Max-Age=0/.test(D[1].cru), r);
    const smtp = { ...process.env }; delete process.env.SMTP_USER; Object.assign(process.env, { RESEND_API_KEY: 're_x', RESEND_FROM: 'Croac <a@b.com>' }); await aparelho('h').pede('codigo', { email: 'hugo@brejo.com' }); ok('com o Resend também envia', resend.length === 1 && resend[0].to[0] === 'hugo@brejo.com' && /\d{6}/.test(resend[0].text)); delete process.env.RESEND_API_KEY; process.env.SMTP_USER = smtp.SMTP_USER;
  },
  async formato() {
    const { p, erros, fechar } = await abrir('sapo', { virtual: true, desenhar: false, dpr: 1, salvo: SALVO }), d = await p.evaluate(() => { __jogo.salvar(); return __jogo.lerSalvo(); }); await fechar(); delete d.passe;
    const fora = Object.keys(d).filter((k) => !Object.hasOwn(CAMPOS, k)); ok('todo campo do save do jogo está na lista da nuvem', !fora.length, fora); ok('um save de verdade passa na conferência', defeito(d) === null, defeito(d)); ok(`tamanho de um save de verdade: ${JSON.stringify(d).length} bytes`, JSON.stringify(d).length < 40000); ok('o jogo abre sem erros', !erros.length, erros);
    ok('capítulo do resumo', [[{}, 1], [{ c2: { fase: 'convite' } }, 1], [{ c2: { fase: 'x' } }, 2], [{ c3: { fase: 'fim' } }, 3], [{ c4: { fase: 'fim' } }, 4], [{ c5: { fase: 'ninho' } }, 5], [{ c6: { chegou: true } }, 6]].every(([s, n]) => resumoDe(s).capitulo === n)); ok('e-mail vira minúsculo e sem espaço', emailLimpo(' Ana.B+1@Brejo.com.br ') === 'ana.b+1@brejo.com.br');
  },
  async jogo() {
    ligaCorreio(); const EMAIL = 'duda@brejo.com', j = await jogo(); await j.foto('menu'); await j.bate(NUVEM); ok('NUVEM no menu principal abre a tela', await j.tem('RECEBER CÓDIGO')); await j.foto('email'); ok('Termos e Privacidade ao pedir o e-mail', await j.tem('TERMOS DE USO') && await j.tem('POLÍTICA DE PRIVACIDADE'));
    await j.p.locator('[role=dialog] input').fill('torto'); const n = COR.cartas.length; await j.toca('RECEBER CÓDIGO'); await j.p.waitForTimeout(600); await j.foto('torto'); ok('e-mail torto não envia nada', COR.cartas.length === n); ok('confirma o e-mail e chega na conta', await entrarNaTela(j, EMAIL)); await j.foto('conta'); await j.toca('SALVAR NA NUVEM AGORA'); const chave = `croac:local:save:v1:${hash(EMAIL)}`; for (let k = 0; k < 40 && !(await CAD.comando('EXISTS', chave)); k++) await j.p.waitForTimeout(100);
    const la = JSON.parse(await CAD.comando('HGET', chave, 'd') ?? 'null'); ok('SALVAR grava o progresso, sem o passe', la?.dados.moedas === 137 && la.resumo.capitulo === 3 && !('passe' in la.dados), la?.resumo); await j.foto('salvo'); ok('sem erros nem bloqueio da CSP', !j.erros.length, j.erros.slice(0, 3));
    // outro aparelho, em pé, com um save mais novo e pequeno
    const t = await jogo({ tela: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, salvo: { fase: 'cartas', tutFeito: 2, moedas: 4, vistos: { vale: true } } }); await t.bate(EM_PE.NUVEM); ok('celular em pé: abre', await t.tem('RECEBER CÓDIGO')); await t.foto('email-em-pe'); await t.toca('Seu e-mail'); await t.p.waitForTimeout(400); await t.foto('teclado-em-pe');
    ok('aparelho novo: pede o código e entra', await entrarNaTela(t, EMAIL)); await t.toca('SALVAR NA NUVEM AGORA'); ok('antes de trocar o save de outro aparelho, pergunta', await t.tem('SIM, TROCAR')); await t.foto('trocar'); await t.toca('NÃO'); ok('NÃO: a nuvem fica igual', JSON.parse(await CAD.comando('HGET', chave, 'd')).versao === la?.versao);
    await t.toca('RESTAURAR DA NUVEM'); ok('mostra o resumo e pede confirmação', await t.tem('SIM, RESTAURAR')); await t.foto('restaurar'); await Promise.all([t.p.waitForEvent('load', { timeout: 60000 }), t.toca('SIM, RESTAURAR')]); await t.pronto(); await t.bate(EM_PE.NUVEM); ok('depois de restaurar, o aparelho continua validado', await t.tem('SALVAR NA NUVEM AGORA')); await t.foto('restaurado'); await t.toca('SALVAR NA NUVEM AGORA'); await t.p.waitForTimeout(1500); const la2 = JSON.parse(await CAD.comando('HGET', chave, 'd')); ok('o progresso restaurado é o do outro aparelho', la2.versao !== la?.versao && la2.resumo.capitulo === 3 && la2.resumo.moedas === 137, la2.resumo);
    await t.toca('VOLTAR'); await t.p.waitForTimeout(500); await t.bate(EM_PE.PASSE); ok('a nuvem não dá o Passe Completo', await t.tem('PAGAR COM CARTÃO')); ok('celular: sem erros', !t.erros.length, t.erros.slice(0, 3)); await t.fim();
    await j.toca('SALVAR NA NUVEM AGORA'); ok('o primeiro aparelho percebe que a nuvem mudou', await j.tem('SIM, TROCAR')); await j.toca('NÃO'); await j.toca('APAGAR'); await j.foto('apagar'); await j.toca('SIM, APAGAR'); ok('APAGAR volta para o e-mail e limpa a nuvem', await j.tem('RECEBER CÓDIGO') && !(await CAD.comando('EXISTS', chave))); await j.fim();
  },
  async espelho() {
    const j = await jogo(), { p } = j, S = ['correio-do-brejo-v3', 'correio-do-brejo-v3-reserva'], tem = () => p.evaluate((k) => localStorage.getItem(k) !== null, S[0]), copia = (k) => p.evaluate((k) => new Promise((f) => { const r = indexedDB.open('croacxpress'); r.onsuccess = () => { const q = r.result.transaction('copias').objectStore('copias').get(k); q.onsuccess = () => { r.result.close(); f(q.result ?? null); }; }; }), k);
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await j.bate([620, 250]); await p.waitForTimeout(3000); await j.abre(); ok('o save automático existe no aparelho', await tem()); ok('e a segunda cópia também', !!(await copia(S[0])));
    // o localStorage perde o save e o passe; ao abrir, os dois voltam. A folha em branco evita que a página, ao sair, grave de novo
    const some = async (ks) => { await p.goto(`${URL0}/em-branco`); await p.evaluate((ks) => ks.forEach((k) => localStorage.removeItem(k)), ks); }; const antes = await copia(S[0]); await some(S); await j.abre(); ok('o save que sumiu volta da segunda cópia', await tem() && !!antes);
    await j.bate(NUVEM); await j.tem('VOLTAR'); await j.toca('VOLTAR'); await some(S); await p.evaluate(() => localStorage.setItem('croacxpress-apagado', '1')); await j.abre(); ok('depois de NOVO JOGO a cópia velha não ressuscita', !(await tem()) && !(await copia(S[0]))); ok('sem erros', !j.erros.length, j.erros.slice(0, 3)); await j.fim();
  },
  async links() {
    // o menu de verdade, com o dedo no lugar em que o próprio jogo aceita o toque
    for (const tela of [{ width: 844, height: 390 }, { width: 640, height: 320 }]) {
      const { p, erros, fechar } = await abrir('sapo', { virtual: true, desenhar: false, dpr: 1, tela, salvo: SALVO }), r = await p.evaluate(() => {
        const J = __jogo, out = {}, bate = (x, y) => { const k = innerWidth / J.tela.larg; for (const n of ['pointerdown', 'pointerup']) { document.querySelector('canvas').dispatchEvent(new PointerEvent(n, { pointerId: 5, clientX: x * k, clientY: y * k, bubbles: true, cancelable: true, pointerType: 'touch' })); __quadros(8); } };
        for (const rot of ['TERMOS DE USO', 'PRIVACIDADE']) { J.abrirMenu('principal'); __quadros(20); let a = null; for (let y = 1; y < J.tela.alt && !a; y += 2) for (let x = 1; x < J.tela.larg; x += 3) { const h = J.ui.noMenu({ x, y }); if (h && J.est.menu.itens[h.i].rot === rot) { a = [x + 6, y + 4]; break; } } if (a) bate(...a); out[rot] = a && J.est.menu.nome; } return out; });
      ok(`menu principal ${tela.width}x${tela.height}: os dois links abrem o texto certo`, r['TERMOS DE USO'] === 'ler:termos' && r.PRIVACIDADE === 'ler:privacidade' && !erros.length, [r, erros]); await fechar();
    }
    const j = await jogo();
    await j.bate(PASSE); await j.tem('PAGAR COM CARTÃO'); await j.foto('checkout'); for (const rot of ['TERMOS DE USO', 'POLÍTICA DE PRIVACIDADE']) { ok(`no pagamento: ${rot}`, await j.tem(rot)); await j.toca(rot); ok(`${rot}: abre e tem páginas`, await j.tem('PRÓXIMA') && !(await j.tem('PAGAR COM CARTÃO', 300))); await j.foto(`checkout-${rot.slice(0, 6)}`); await j.toca('VOLTAR'); ok('VOLTAR devolve ao pagamento', await j.tem('PAGAR COM CARTÃO')); }
    await j.toca('PAGAR COM PIX'); ok('no Pix também', await j.tem('TERMOS DE USO') && await j.tem('POLÍTICA DE PRIVACIDADE') && await j.tem('IR PARA O PAGAMENTO')); await j.foto('checkout-pix'); ok('sem erros', !j.erros.length, j.erros.slice(0, 3)); await j.fim();
    const t = await jogo({ tela: { viewport: { width: 640, height: 320 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } }); await t.bate(PASSE); await t.tem('PAGAR COM CARTÃO'); ok('celular pequeno: os links também estão no pagamento', await t.tem('TERMOS DE USO') && await t.tem('POLÍTICA DE PRIVACIDADE')); await t.foto('checkout-pequeno'); await t.toca('AGORA NÃO'); await t.p.waitForTimeout(500); await t.foto('menu-pequeno'); await t.bate(NUVEM); await t.tem('RECEBER CÓDIGO'); await t.foto('email-pequeno'); await t.fim();
    const { CONCORDA } = await import('../../sapo/src/passe/leitor.js').catch(() => ({})); const f = CONCORDA ?? (await readFile(`${raiz}/src/passe/leitor.js`, 'utf8')); ok('a frase de concordância está inteira', f.includes('AO CONTINUAR, VOCÊ CONCORDA COM OS TERMOS DE USO E A POLÍTICA DE PRIVACIDADE'));
  },
};
for (const q of quais.split(',')) { console.log(`── ${q} ──`); await T[q](); }
await nav?.close(); srv.close(); COR.fechar(); CAD.fechar(); console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
