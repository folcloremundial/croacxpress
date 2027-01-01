// POST /api/loja: entrega o que foi comprado na Loja do Brejo. Quem diz se está pago é a Stripe ou o Mercado Pago, sempre; o resto é só o código da compra.
//   { aparelho, compra: 'cs_...' | 'ORD...' }   ao voltar do pagamento
//   { aparelho, email, codigo? }                JÁ COMPREI: roupas e sem anúncios voltam; moedas só saem se ninguém as recebeu ainda.
//                                               Pede o código enviado ao e-mail (api/_nuvem.js provarEmail); sem ele: 401 pede_codigo
//   { aparelho, recibos: ['L1...', ...] }       a conferência do dia: o que ainda vale e o que foi devolvido
// Resposta: { itens: [{ compra, produto, como, recibo?, moedas?, cupom? }] }. como: 'pago', 'entregue' (moedas já recebidas em outro aparelho), 'limite' ou o motivo.
import { PRODUTOS, PASSE, PASSE_MOEDAS, SEM_ANUNCIOS, soCampos } from './_catalogo.js';
import { Falha, aparelhoDe, comErros, corpoDe, freio, origem, responder } from './_comum.js';
import { aoConferir, comprasDe, contaDe, cupomDe, levarMoedas } from './_loja.js';
import { ORDEM, emailDe, porOrdem } from './_mercadopago.js';
import { provarEmail } from './_nuvem.js';
import { cabeAparelho, registrarCompra } from './_registro.js';
import { compraDoSelo, recibo } from './_selo.js';
import { SESSAO, porSessao } from './_stripe.js';

const lojaDe = (id) => { if (typeof id === 'string' && SESSAO.test(id)) return ['stripe', porSessao]; if (typeof id === 'string' && ORDEM.test(id)) return ['mp', porOrdem]; throw new Falha('compra', 400); };
async function entregar(id, aparelho) {
  const [loja, consultar] = lojaDe(id), r = await aoConferir(loja, await consultar(id)), p = r.produto && PRODUTOS[r.produto], diz = (como, mais) => ({ compra: id, produto: r.produto ?? null, como, ...mais });
  if (!p) return diz('nao_achei'); if (r.como !== 'pago') return diz(r.como ?? 'nao_achei');
  // o passe: aqui só saem as moedas dele, uma vez, para o primeiro aparelho. Quem abre os capítulos é decidir() (_selo.js)
  if (r.produto === PASSE) return (await levarMoedas(loja, id, aparelho)) ? diz('pago', { produto: PASSE_MOEDAS, moedas: p.moedas, recibo: recibo(loja, id, aparelho, PASSE_MOEDAS, { m: p.moedas }) }) : diz('passe');
  if (p.tipo === 'moedas') { if (!(await levarMoedas(loja, id, aparelho))) return diz('entregue'); await registrarCompra(loja, id, 'pago'); return diz('pago', { moedas: p.moedas, recibo: recibo(loja, id, aparelho, r.produto, { m: p.moedas }) }); }
  if (!(await cabeAparelho(loja, id, aparelho))) return diz('limite');
  await registrarCompra(loja, id, 'pago'); return diz('pago', { recibo: recibo(loja, id, aparelho, r.produto), ...(r.produto === SEM_ANUNCIOS && { cupom: (await cupomDe(r.conta)) === 'available' }) });
}
export const POST = comErros(async (req) => {
  origem(req); await freio(req, 'loja', 30, { pagou: true }); const q = soCampos(await corpoDe(req, 32768), 'aparelho', 'compra', 'email', 'codigo', 'recibos'), aparelho = aparelhoDe(q.aparelho); let ids;
  if (q.compra !== undefined) ids = [q.compra];
  else if (q.email !== undefined) { await freio(req, 'loja-email', 6); await provarEmail(req, aparelho, q.email, q.codigo); ids = (await comprasDe(contaDe(emailDe(q.email)))).map((c) => c.slice(c.indexOf(':') + 1)); }
  else if (Array.isArray(q.recibos)) { if (!q.recibos.length || q.recibos.length > 12) throw new Falha('falta', 400); ids = q.recibos.map((t) => (typeof t === 'string' && t.startsWith('L1.') ? compraDoSelo(t) : null)); }
  else throw new Falha('falta', 400);
  const itens = []; for (let k = 0; k < ids.length; k += 6) itens.push(...(await Promise.all(ids.slice(k, k + 6).map((id) => entregar(id, aparelho))))); return responder({ itens });
});
