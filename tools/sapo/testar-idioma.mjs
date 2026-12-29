// Português e inglês: dicionário, detecção, botão, telas e pagamento.   node tools/sapo/testar-idioma.mjs [partes: dicionario,rede,menu,mapas,zonas,pagar; rede usa o dist] [pasta das fotos]
// "sobrou" lista tudo o que a tela tentou mostrar em inglês e não tinha tradução (window.__idioma.faltas): o esperado é vazio.
import { readFile } from 'node:fs/promises'; import { mkdirSync } from 'node:fs'; import vm from 'node:vm';
import http from 'node:http'; import { createRequire } from 'node:module'; import { abrir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [quais = 'dicionario,menu,mapas,pagar', FOTOS] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };
const CHAVE = 'croacxpress-idioma', espera = (p, ms) => p.waitForTimeout(ms);
const jogo = async (idioma, mais = {}) => { const b = await abrir(raiz, { idioma, toque: true, dpr: 1, ...mais }); await b.p.addStyleTag({ content: '#depurar{display:none!important}' }); await b.p.waitForFunction(() => !document.querySelector('#carregando')); b.foto = async (n) => { if (FOTOS) await b.p.screenshot({ path: `${FOTOS}/${n}.png` }); }; b.sobrou = () => b.p.evaluate(() => [...__idioma.faltas]); return b; };
/** o site pronto (sapo/dist), como vai ao ar */
const servir = async () => { const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', mp3: 'audio/mpeg' }, s = http.createServer(async (q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; try { const c = await readFile(`${raiz}/dist/${f}`); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] ?? 'application/octet-stream' }); r.end(c); } catch { r.writeHead(404); r.end(); } }); await new Promise((k) => s.listen(0, '127.0.0.1', k)); return { url: `http://127.0.0.1:${s.address().port}/`, fechar: () => s.close() }; };
const T = {
  async dicionario() {
    let q; const cx = { window: { __idioma: { dicionario: (d) => { q = d; } } } }; vm.runInNewContext(await readFile(`${raiz}/js/ingles.js`, 'utf8'), cx);
    const tudo = Object.values(q).flatMap((o) => Object.entries(o)), LETRA = /^[A-Z0-9 .,!?:;\-/'()+"=><%*“”…→·#$@€{}\nÁÀÂÃÉÊÍÓÔÕÚÇ]*$/; ok('mais de 4 mil frases', tudo.length > 4000, tudo.length);
    ok('só letras que o jogo sabe desenhar', tudo.every(([, e]) => LETRA.test(e)), tudo.filter(([, e]) => !LETRA.test(e)).slice(0, 5)); ok('nenhum pedaço inventado', Object.entries(q.P).every(([p, e]) => (e.match(/\{\d+\}/g) ?? []).every((x) => p.includes(x))));
    const doc = await import('../../sapo/js/legal-en.js'), pt = (await import('../../sapo/js/legal.js')).TEXTOS, en = doc.textosEmIngles({ VENDEDOR: 'X', CONTATO: 'y@z', ANUNCIO: false }); for (const k of ['privacidade', 'termos']) ok(`${k}: as mesmas ${pt[k].partes.length} partes nos dois idiomas`, pt[k].partes.length === en[k].partes.length);
  },
  async menu() {
    for (const [nav, quer] of [['pt-BR', 'pt'], ['pt-PT', 'pt'], ['es-ES', 'en']]) {
      const b = await jogo(nav, { menu: true }), v = () => b.p.evaluate((c) => ({ l: __idioma.lang, h: document.documentElement.lang, g: localStorage.getItem(c), r: __jogo.est.menu.itens.find((i) => i.acao === 'idioma')?.rot }), CHAVE), a = await v(); await espera(b.p, 900); await b.foto(`menu-${nav}`);
      ok(`${nav}: abre em ${quer}, sem gravar escolha`, a.l === quer && a.g === null, a); if (quer === 'pt') ok('em português o dicionário nem é baixado', !(await b.p.evaluate(() => __idioma.chegou)));
      if (nav !== 'pt-PT') { const antes = await b.p.evaluate(() => JSON.stringify(__jogo.lerSalvo())); await b.p.evaluate(() => __jogo.est.menu.itens.find((i) => i.acao === 'idioma').f()); await espera(b.p, 1500); const d = await v(); ok('o botão troca e guarda', d.l !== quer && d.g === d.l && d.h.startsWith(d.l), d); ok('o jogo salvo não muda', antes === (await b.p.evaluate(() => JSON.stringify(__jogo.lerSalvo()))));
        await b.p.reload(); await b.p.waitForFunction(() => window.__pronto); ok('a escolha vale ao abrir de novo', (await v()).l === d.l);
        for (const m of ['opcoes', 'graficos', 'som', 'jogabilidade', 'camera', 'creditos', 'como', 'responsaveis', 'ler:termos', 'ler:privacidade']) { await b.p.evaluate((x) => { __idioma.trocar('en'); __jogo.abrirMenu(x); }, m); await espera(b.p, 260); await b.foto(`${m.replace(':', '-')}`); } ok('menus: sobrou', !(await b.sobrou()).length, await b.sobrou()); }
      ok('sem erros', !b.erros.length, b.erros); await b.fechar();
    }
  },
  async rede() {   // um arquivo de idioma que falha não pode derrubar o jogo
    for (const [arq, nav, quer] of [['idioma', 'pt-BR', 'pt'], ['idioma', 'en-US', 'en'], ['ingles', 'en-US', 'pt']]) { const b = await chromium.launch(), s = await servir(), p = await (await b.newContext({ locale: nav, viewport: { width: 844, height: 390 } })).newPage(); await p.route(`**/js/${arq}.js`, (r) => r.fulfill({ status: 403, body: '' })); await p.goto(s.url); const abriu = await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 40000 }).then(() => true, () => false); ok(`sem ${arq}.js (${nav}): o jogo abre em ${quer}`, abriu && (await p.evaluate(() => __idioma.lang)) === quer); if (FOTOS) await p.screenshot({ path: `${FOTOS}/sem-${arq}-${nav}.png` }); await b.close(); s.fechar(); }
  },
  async mapas() {
    const b = await jogo('en-US', { salvo: { fase: 'fim', final: true, moedas: 500 } }), J = (f, a) => b.p.evaluate(f, a); await espera(b.p, 1500); await J(() => __jogo.sapo.colocar(__jogo.CORREIO.x + 2.5, __jogo.CORREIO.z + 1)); await espera(b.p, 600);
    await J(() => { __jogo.est.falas = ['CHEFE DO CORREIO: CARTAS DO DIA! TRÊS ENVELOPES, TRÊS MORADORES. CADA UM RENDE MOEDAS. VAI LÁ, CARTEIRO!']; __jogo.est.falaT = 0; }); await espera(b.p, 700); await b.foto('fala'); const f = await J(() => __jogo.est.falaTexto); ok('a fala é digitada em inglês', f.length > 3 && 'DAILY LETTERS! THREE ENVELOPES'.startsWith(f.slice(0, 20)), f); await J(() => { __jogo.est.falas.length = 0; });
    for (const k of ['LOJA', 'CATÁLOGO', 'ISCAS']) { await J((n) => __jogo.bolsa().find((x) => x.rot === n).f(), k); const n = await J(() => __jogo.est.painel.itens.length); for (let i = 0; i < Math.min(n, 24); i++) { await J((s) => { __jogo.est.painel.sel = s; }, i); await espera(b.p, 90); } await b.foto(k); await J(() => { __jogo.est.painel = null; }); }
    for (const m of ['pausa', 'melhorias', 'segredos', 'lugares', 'sacos']) { await J((x) => __jogo.abrirMenu(x), m); await espera(b.p, 220); await b.foto(m); } await J(() => { __jogo.est.menu = null; __jogo.est.titulo = false; });
    for (const k of ['trofeus.abrir', 'tesouros.abrirMural', 'vizinhos.abrirAlbum']) { await J((n) => { const [o, m] = n.split('.'); __jogo.est.painel = null; __jogo[o][m](); }, k); const n = await J(() => __jogo.est.painel?.itens.length ?? 0), abas = await J(() => __jogo.est.painel?.niveis?.length ?? 1); for (let i = 0; i < Math.min(n, 12); i++) { await J((s) => { __jogo.est.painel.sel = s; }, i); await espera(b.p, 80); } await b.foto(k); await J(() => { __jogo.est.painel = null; }); }
    ok('Vale: sobrou', !(await b.sobrou()).length, await b.sobrou()); ok('sem erros', !b.erros.length, b.erros); await b.fechar();
  },
  async zonas() {   // os outros mapas, abertos direto
    for (const [z, entra] of [['serra', 'irSerra'], ['ninho', 'irAoNinho'], ['lago', 'irAoLago'], ['pantano', 'entrarPelaHistoria']]) { const b = await jogo('en-US', { salvo: { fase: 'fim', final: true } }); await b.p.evaluate((f) => { __jogo[f](); }, entra).catch((e) => console.log(e.message)); await espera(b.p, 9000); await b.foto(`zona-${z}`); ok(`${z}: sobrou`, !(await b.sobrou()).length, await b.sobrou()); await b.fechar(); }
  },
  async pagar() {
    for (const [nav, en] of [['en-US', true], ['pt-BR', false]]) {
      const b = await jogo(nav, { menu: true }), D = (r) => b.p.locator(`[role=dialog] button[aria-label="${r}"]`), rotulos = () => b.p.evaluate(() => [...document.querySelectorAll('[role=dialog] button')].map((x) => x.getAttribute('aria-label'))), pedidos = [];
      await b.p.route('**/api/**', (r) => { pedidos.push([new URL(r.request().url()).pathname, r.request().postDataJSON?.()]); r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: 'https://checkout.stripe.com/c/pay/cs_test_x' }) }); }); await b.p.route('https://checkout.stripe.com/**', (r) => r.fulfill({ contentType: 'text/html', body: 'pagamento' }));
      await b.p.evaluate(() => { __jogo.mostrarPagar('pagar', { id: 'skin_galinha', nome: 'GALINHA', centavos: 290, texto: 'SÓ ENFEITE' }); }); const cartao = en ? 'Pay by card' : 'PAGAR COM CARTÃO'; await D(cartao).waitFor({ state: 'attached' }); await espera(b.p, 400); await b.foto(`pagar-${nav}`); const r = await rotulos();
      ok(`${nav}: cartão ${en ? 'e nada de Pix' : 'e Pix'}`, r.includes(cartao) && r.some((x) => /pix|mercado/i.test(x ?? '')) === !en, r); await b.p.evaluate(() => { const c = document.querySelector('[role=dialog] input[type=email]') ?? document.querySelector('input[type=email]'); c.value = 'ana@brejo.com'; }); await D(cartao).evaluate((x) => x.click()); await b.p.waitForURL(/checkout\.stripe/, { timeout: 8000 }).catch(() => {});
      const c = pedidos.find(([u]) => u === '/api/create-checkout'); ok(`${nav}: o cartão abre a Stripe com o e-mail e o produto`, /checkout\.stripe/.test(b.p.url()) && c?.[1].productId === 'skin_galinha' && c[1].email === 'ana@brejo.com', [b.p.url(), c]); ok('sem erros', !b.erros.length, b.erros); await b.fechar();
    }
  },
};
for (const q of quais.split(',')) { console.log(`── ${q}`); await T[q](); }
console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
