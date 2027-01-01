// JÁ COMPREI com o código do e-mail, na tela de verdade: a loja e o passe pedem o código, ele chega por e-mail (correio de mentira na
// máquina) e só com ele as compras voltam. O servidor é o de verdade (api/), com um Redis de verdade; o jogo é o da bancada.
//   node tools/sapo/testar-codigo-compras.mjs [pasta das fotos]
import { rotaDeVerdade } from './rotas.mjs';
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
import { ligarCaderno, ligarCorreio } from './caderno-de-verdade.mjs';
const FOTOS = process.argv[2]; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };
const CAD = await ligarCaderno(), COR = await ligarCorreio(), rede = globalThis.fetch;
Object.assign(process.env, { PASSE_SEGREDO: 'segredo-de-mentira', STORAGE_KV_REST_API_URL: 'https://caderno.test', STORAGE_KV_REST_API_TOKEN: 'token-de-mentira', VIP_EMAILS: 'vip@brejo.com',
  SMTP_USER: 'brejo', SMTP_PASS: 'x', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(COR.porta), SMTP_FROM: 'correio@brejo.test' });
for (const k of ['STRIPE_SECRET_KEY', 'MERCADOPAGO_ACCESS_TOKEN', 'RESEND_API_KEY']) delete process.env[k];
globalThis.fetch = async (u, o) => (String(u) === 'https://caderno.test' ? CAD.atende(o) : rede(u, o));
const API = {}; for (const r of ['verify-purchase', 'loja', 'mercadopago/verify', 'save-nuvem']) API[r] = (await rotaDeVerdade(r)).POST;
const carta = (e) => [...COR.cartas].reverse().find((c) => c.para === e), codigo = (e) => carta(e)?.texto.match(/\b\d{6}\b/)?.[0];
const chamadas = [];

async function abrirJogo(tela) {
  const a = await abrir('.', { virtual: false, desenhar: true, tela, dpr: 2 }), { p } = a;
  await p.route('**/api/**', async (rt) => {
    const q = rt.request(), u = new URL(q.url()), rota = u.pathname.slice(5), f = API[rota]; chamadas.push(rota);
    if (!f) return rt.fulfill({ status: 404, body: '{}' });
    const r = await f(new Request(`https://croacxpress.com.br${u.pathname}`, { method: q.method(), headers: { ...q.headers(), host: 'croacxpress.com.br', origin: 'https://croacxpress.com.br', 'x-forwarded-for': `10.1.${++ip}.9` }, body: q.postData() }));
    const t = await r.text(); respostas.push(t); return rt.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: t });
  });
  const B = (rot) => p.locator(`[role=dialog] button[aria-label^="${rot}"]`), tem = (rot, ms = 8000) => B(rot).first().waitFor({ state: 'attached', timeout: ms }).then(() => true, () => false);
  const campo = p.locator('[role=dialog] input');
  // no celular o campo mora no painel do teclado (teclado.js): toca no botão com a cara do campo, escreve e confirma com Enter
  const escreve = async (v, enviar = true) => { if (!(await campo.isVisible())) { await B('Escrever').first().evaluate((b) => b.click()); await campo.waitFor({ state: 'visible', timeout: 4000 }); } await campo.fill(''); await campo.pressSequentially(v); if (enviar) await campo.press('Enter'); };
  return { a, p, tem, escreve, toca: (rot) => B(rot).first().evaluate((b) => b.click()), campo, foto: async (k) => { await p.waitForTimeout(300); if (FOTOS) await p.screenshot({ path: `${FOTOS}/${k}.png` }); } };
}
let ip = 0; const respostas = [];
for (const [nome, tela] of [['360x800', { width: 360, height: 800 }], ['412x915', { width: 412, height: 915 }]]) {
  // ── loja: JÁ COMPREI ──
  { const { a, p, tem, escreve, campo, foto } = await abrirJogo(tela);
    await p.evaluate(() => __motor.reais.recuperar()); ok(`${nome} loja: a tela abre`, await tem('RECUPERAR'));
    const n0 = COR.cartas.length; await escreve('vip@brejo.com');
    ok(`${nome} loja: só o e-mail não basta, o código vai para o e-mail`, await tem('CONFIRMAR') && COR.cartas.length === n0 + 1 && /compras/.test(carta('vip@brejo.com')?.texto ?? ''), carta('vip@brejo.com')?.texto);
    ok(`${nome} loja: o campo passa a pedir 6 números`, (await campo.getAttribute('inputmode')) === 'numeric' && (await campo.inputValue()) === ''); await foto(`loja-codigo-${nome}`);
    await escreve('12ab34', false); ok(`${nome} loja: o campo do código só aceita números`, (await campo.inputValue()) === '1234', await campo.inputValue()); await foto(`loja-teclado-${nome}`);
    const c = codigo('vip@brejo.com'); await escreve(c === '000000' ? '111111' : '000000'); await p.waitForTimeout(900);
    ok(`${nome} loja: código errado não entrega nada`, !(await tem('VOLTAR AO JOGO', 800)) && await tem('CONFIRMAR'));
    await escreve(c); ok(`${nome} loja: com o código certo as compras voltam`, await tem('VOLTAR AO JOGO')); await foto(`loja-feito-${nome}`);
    { const e = a.erros.filter((x) => !/Failed to load resource: .*(401|403)/.test(x)); ok(`${nome} loja: sem erros (o 401 e o 403 são as respostas esperadas)`, !e.length, e.slice(0, 3)); } await a.fechar(); }
  // ── passe: JÁ COMPREI noutro aparelho ──
  { const { a, p, tem, escreve, foto } = await abrirJogo(tela);
    await p.evaluate(() => __motor.mostrarPasse('email')); ok(`${nome} passe: a tela abre`, await tem('RECUPERAR'));
    await escreve('vip@brejo.com'); ok(`${nome} passe: pede o código`, await tem('CONFIRMAR')); await foto(`passe-codigo-${nome}`);
    await escreve(codigo('vip@brejo.com')); ok(`${nome} passe: com o código o passe volta`, await tem('VAMOS', 10000)); await foto(`passe-feito-${nome}`);
    { const e = a.erros.filter((x) => !/Failed to load resource: .*(401|403)/.test(x)); ok(`${nome} passe: sem erros (o 401 é a resposta esperada)`, !e.length, e.slice(0, 3)); } await a.fechar(); }
}
ok('o código nunca volta na resposta do servidor', COR.cartas.every((k) => { const c = k.texto.match(/\b\d{6}\b/)?.[0]; return !respostas.some((t) => t.includes(c)); }));
CAD.fechar(); console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
