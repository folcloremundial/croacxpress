// O e-mail VIP libera tudo o que o Passe Completo libera. O servidor é o de verdade (api/), com um Redis e um correio de verdade nesta máquina;
// os e-mails são inventados e a Stripe e o Mercado Pago ficam desligados. As telas são as da bancada; o selo e o jogo sem internet, os do dist.
//   PASSE_SEGREDO=segredo-de-mentira npm run build && node tools/sapo/testar-vip.mjs [partes: api,telas,app] [pasta das fotos]
import { rotaDeVerdade } from './rotas.mjs';
import http from 'node:http'; import { mkdirSync } from 'node:fs'; import { readFile } from 'node:fs/promises'; import { extname, join } from 'node:path'; import { createRequire } from 'node:module';
import { abrir } from './bancada.mjs'; import { ligarCaderno, ligarCorreio } from './caderno-de-verdade.mjs';
const [quais = 'api,telas,app', FOTOS] = process.argv.slice(2), raiz = new URL('../..', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0, ip = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };
const CAD = await ligarCaderno(), COR = await ligarCorreio(), rede = globalThis.fetch, VIP = 'vip@brejo.com';
Object.assign(process.env, { PASSE_SEGREDO: 'segredo-de-mentira', STORAGE_KV_REST_API_URL: 'https://caderno.test', STORAGE_KV_REST_API_TOKEN: 'token-de-mentira', VIP_EMAILS: VIP, SMTP_USER: 'brejo', SMTP_PASS: 'x', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(COR.porta), SMTP_FROM: 'correio@brejo.test' });
for (const k of ['STRIPE_SECRET_KEY', 'MERCADOPAGO_ACCESS_TOKEN', 'RESEND_API_KEY']) delete process.env[k];
globalThis.fetch = async (u, o) => (String(u) === 'https://caderno.test' ? CAD.atende(o) : rede(u, o)); console.error = () => {};
const API = {}; for (const r of ['verify-purchase', 'loja', 'mercadopago/verify', 'save-nuvem']) API[r] = (await rotaDeVerdade(r)).POST;
const { lacrar, abrirLacre } = await import('../../js/integridade.js');
const atende = (rota, corpo, h = {}) => API[rota](new Request(`https://croacxpress.com.br/api/${rota}`, { method: 'POST', headers: { 'content-type': 'application/json', host: 'croacxpress.com.br', 'x-forwarded-for': `10.2.${++ip >> 8}.${ip & 255}`, ...h }, body: corpo }));
const chama = async (rota, corpo) => (await atende(rota, JSON.stringify(corpo))).json(), ap = (n) => `aparelho-${String(n).padStart(16, '0')}`;
const codigo = (e) => [...COR.cartas].reverse().find((c) => c.para === e)?.texto.match(/\b\d{6}\b/)?.[0], semFreio = async () => { for (const k of await CAD.comando('KEYS', '*')) if (k.includes('freio:')) await CAD.comando('DEL', k); };
/** JÁ COMPREI inteiro: pede o código, lê a carta e confere */
const recupera = async (email, aparelho) => { await semFreio(); await chama('save-nuvem', { acao: 'codigo', aparelho, email, para: 'compras' }); return chama('verify-purchase', { aparelho, email, codigo: codigo(email) }); };

const T = {
  async api() {
    for (let k = 1; k <= 6; k++) { const d = await recupera(VIP, ap(k)); ok(`VIP no aparelho ${k}: passe com selo`, d.pago && d.fullGameUnlocked && /^P2\./.test(d.token), d); }
    const selo = (await recupera(VIP, ap(1))).token; ok('a conferência do dia mantém o passe', (await chama('verify-purchase', { aparelho: ap(1), token: selo })).pago === true);
    ok('sem o código do e-mail: nada', (await chama('verify-purchase', { aparelho: ap(90), email: VIP })).erro === 'pede_codigo');
    for (const [como, lista, email] of [['entre aspas', `"outra@brejo.com,${VIP}"`, VIP], ['nome e <e-mail>', `Flor <${VIP}>, outra@brejo.com`, VIP], ['uma por linha, com espaço invisível', `outra@brejo.com\n\u200b${VIP}\u200b\n`, VIP], ['Gmail escrito com pontos na lista', 'flor.do.brejo@gmail.com', 'flordobrejo@gmail.com'], ['Gmail escrito com pontos na tela', 'flordobrejo@gmail.com', 'flor.do.brejo@gmail.com']]) {
      process.env.VIP_EMAILS = lista; ok(`lista ${como}: vale`, (await recupera(email, ap(20))).pago === true); }
    process.env.VIP_EMAILS = `${VIP}, flor@brejo.com`; for (const e of ['outra@brejo.com', 'f.lor@brejo.com', 'ip@brejo.com', 'vip@brejo.com.br']) ok(`${e} não é VIP`, !(await recupera(e, ap(30))).pago);
    process.env.VIP_EMAILS = 'outra@brejo.com'; ok('saiu da lista: o passe sai na conferência', (await chama('verify-purchase', { aparelho: ap(1), token: selo })).motivo === 'nao_achei'); process.env.VIP_EMAILS = VIP;
  },
  async telas() {
    for (let k = 1; k <= 3; k++) await recupera(VIP, ap(k));   // o VIP já usou 3 aparelhos: os de baixo são o 4º em diante
    await Promise.all([['360x800', { width: 360, height: 800 }], ['412x915', { width: 412, height: 915 }]].map(async ([nome, tela]) => {
      for (const porta of ['passe', 'loja', 'nuvem']) {
        const a = await abrir(raiz, { virtual: false, desenhar: true, tela, dpr: 2, toque: true, busca: '&passe=1' }), { p } = a, n = `${nome} ${porta}:`;
        await p.context().route('**/api/**', async (rt) => { const q = rt.request(), rota = new URL(q.url()).pathname.slice(5); if (!API[rota]) return rt.fulfill({ status: 404, body: '{}' });
          const r = await atende(rota, q.postData(), { cookie: a.bolo ?? '' }), b = r.headers.get('set-cookie'); if (b) a.bolo = b.split(';')[0]; return rt.fulfill({ status: r.status, body: await r.text() }); });
        const B = (rot) => p.locator(`[role=dialog] button[aria-label^="${rot}"]`), tem = (rot, ms = 9000) => B(rot).first().waitFor({ state: 'attached', timeout: ms }).then(() => true, () => false), campo = p.locator('[role=dialog] input');
        const escreve = async (v) => { if (!(await campo.isVisible())) { await (porta === 'nuvem' ? p.locator('[role=dialog] button[aria-label^="Seu e-mail"], [role=dialog] button[aria-label^="Código"]') : B('Escrever')).first().evaluate((b) => b.click()).catch(() => {}); await campo.waitFor({ state: 'visible', timeout: 5000 }); } await campo.fill(''); await campo.pressSequentially(v); await campo.press('Enter'); };
        const foto = async (k) => { if (FOTOS) { await p.waitForTimeout(700); await p.screenshot({ path: `${FOTOS}/${k}-${nome}.png` }); } };
        const abre = () => p.evaluate((q) => { document.querySelector('#depurar')?.style.setProperty('display', 'none'); if (q === 'passe') __motor.mostrarPasse('email'); else if (q === 'loja') __motor.reais.recuperar(); else __motor.mostrarNuvem(); }, porta);
        const solto = () => p.evaluate(() => { const f = __motor.reais.pacotes(), d = (id) => f.find((x) => x.id === id).dela(); return { jogo: __jogo.est.fullGameUnlocked === true, passe: d('pass_complete'), semAnuncios: d('no_ads_bundle') }; });
        const antes = await solto(); ok(`${n} antes, tudo trancado`, !antes.jogo && !antes.passe && !antes.semAnuncios, antes); await semFreio(); await abre();
        if (porta === 'nuvem') await p.waitForTimeout(1500); else await tem('RECUPERAR'); const cartas = COR.cartas.length, meu = `${VIP}`;
        // um de cada vez: as duas telas usam o mesmo e-mail, e cada uma precisa ler a sua carta
        await (globalThis.vez = (globalThis.vez ?? Promise.resolve()).then(async () => { const k = COR.cartas.length; await escreve(meu); for (let i = 0; i < 60 && COR.cartas.length === k; i++) await p.waitForTimeout(100); a.codigo = codigo(VIP); }).catch((e) => { a.falha = String(e).slice(0, 200); }));
        ok(`${n} o código chega por e-mail`, COR.cartas.length > cartas && !!a.codigo, a.falha); await p.waitForTimeout(600); await escreve(a.codigo ?? '000000').catch(() => {});
        const fim = { passe: 'VAMOS', loja: 'VOLTAR AO JOGO', nuvem: 'SALVAR NA NUVEM' }[porta]; ok(`${n} com o código, a tela confirma`, await tem(fim)); await p.waitForTimeout(500); await foto(porta);
        const d = await solto(); ok(`${n} jogo inteiro, passe e sem anúncios liberados`, d.jogo && d.passe && d.semAnuncios, d);
        if (d.jogo) { await p.evaluate(() => [...document.querySelectorAll('[role=dialog] button')].find((b) => /^(VAMOS|VOLTAR)/.test(b.getAttribute('aria-label')))?.click()); await p.waitForTimeout(400); ok(`${n} a porta dos capítulos 3 a 6 abre`, await p.evaluate(() => __motor.podeEntrar() && !document.querySelector('[role=dialog]')));
          const o = abrirLacre(await p.evaluate(() => localStorage.getItem('croacxpress-passe'))); ok(`${n} o selo fica guardado no aparelho`, /^P2\./.test(o?.t ?? '')); }
        await a.fechar();
      } }));
  },
  async app() {   // o jogo publicado (dist): selo conferido com a chave de verdade, no navegador e instalado, com e sem internet
    const { chromium } = createRequire(import.meta.url)('playwright'), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
    const srv = http.createServer(async (q, s) => { const u = new URL(q.url, 'http://x'); if (u.pathname.startsWith('/api/')) { const c = []; for await (const b of q) c.push(b); const f = API[u.pathname.slice(5)]; const r = f && q.method === 'POST' ? await atende(u.pathname.slice(5), Buffer.concat(c).toString()) : new Response('{}', { status: 404 }); s.writeHead(r.status); return s.end(await r.text()); }
      try { const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1), b = await readFile(join(raiz, 'dist', f)); s.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream' }); s.end(b); } catch { s.writeHead(404); s.end(); } });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const nav = await chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/`;
    await Promise.all(['navegador', 'app instalado'].map(async (onde, k) => {
      const a = ap(50 + k), d = await (k ? new Promise((r) => setTimeout(r, 900)) : Promise.resolve()).then(() => recupera(VIP, a)), c = await nav.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true }), p = await c.newPage(); ok(`${onde}: o servidor dá o selo`, d.pago === true, d);
      if (k) await (await c.newCDPSession(p)).send('Emulation.setEmulatedMedia', { features: [{ name: 'display-mode', value: 'standalone' }] });
      await p.addInitScript(([s, v]) => { if (!localStorage.getItem('ja')) { localStorage.setItem('ja', 1); localStorage.setItem('croacxpress-passe', v); localStorage.setItem('correio-do-brejo-v2', JSON.stringify(s)); } }, [{ fase: 'fim', final: true, tutFeito: 2, c2: { fase: 'fim' } }, lacrar({ a, t: d.token ?? 'P2.x.y', c: Date.now() })]);
      const abre = async () => { await p.goto(`${url}?jogar=1`); await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 60000, polling: 250 }); };
      // só o passe conferido pede os quatro capítulos para o jogo sem internet
      const capitulos = () => p.evaluate(async () => { const L = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) L.push(r.url); return ['pantano', 'serra', 'nuvens', 'lago'].filter((q) => L.some((u) => u.includes('/partes/') && u.includes(q))).length; });
      await abre(); let n = 0; for (let i = 0; i < 80 && (n = await capitulos()) < 4; i++) await p.waitForTimeout(400); ok(`${onde}: o passe vale no jogo publicado (os 4 capítulos ficam guardados no aparelho)`, n === 4, n);
      await c.setOffline(true); await p.waitForTimeout(500); let abriu = true; await abre().catch(() => { abriu = false; }); const o = abrirLacre(await p.evaluate(() => localStorage.getItem('croacxpress-passe')).catch(() => '')); ok(`${onde}: sem internet o jogo abre e o passe continua`, abriu && o?.t === d.token); await c.close();
    })); await nav.close(); srv.close();
  },
};
for (const q of quais.split(',')) { console.log(`── ${q}`); try { await T[q](); } catch (e) { ok(`${q} foi até o fim`, false, String(e?.stack ?? e).slice(0, 400)); } }
COR.fechar(); CAD.fechar(); console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
