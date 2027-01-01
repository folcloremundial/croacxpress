// POST /api/mercadopago/verify { aparelho, order_id | email (+ codigo) | token }: a compra existe e está paga? Quem responde é o Mercado Pago, sempre:
// o que vem escrito no endereço de volta não vale como prova. Pago: devolve o selo do passe para este aparelho.
import { Falha, aparelhoDe, comErros, corpoDe, freio, origem, responder } from '../_comum.js';
import { PASSE } from '../_catalogo.js';
import { comprasDe, contaDe } from '../_loja.js';
import { compraDoSelo, decidir } from '../_selo.js';
import { ORDEM, emailDe, mercadoPago, porOrdem, referencia, situacao } from '../_mercadopago.js';
import { VIP, porVip, vipDoEmail } from '../_vip.js';
import { provarEmail } from '../_nuvem.js';

const DIA = 864e5, COMECO = Date.UTC(2026, 11, 20);   // antes disto o passe não era vendido aqui
/** a busca do Mercado Pago aceita no máximo 30 dias por vez: vai de janela em janela, da mais nova para a mais antiga */
async function porEmail(texto) {
  const email = emailDe(texto), external_reference = referencia(email), janelas = []; let melhor = { id: null, como: null };
  for (const c of await comprasDe(contaDe(email))) if (c.startsWith('mp:')) { const q = await porOrdem(c.slice(3)); if (q.produto === PASSE && q.como === 'pago') return q; }   // o passe comprado com cupom tem outra referência
  for (let fim = Date.now(); fim > COMECO && janelas.length < 60; fim -= 29 * DIA) janelas.push({ begin_date: new Date(Math.max(COMECO, fim - 29 * DIA)).toISOString(), end_date: new Date(fim).toISOString(), external_reference, limit: '50' });
  for (let k = 0; k < janelas.length; k += 6) for (const l of await Promise.all(janelas.slice(k, k + 6).map((get) => mercadoPago('orders', { get })))) for (const o of l?.data ?? []) {
    if (o.external_reference !== external_reference) continue; const q = situacao(o); if (q.como === 'pago') return { id: o.id, ...q }; if (['processando', 'devolvido', 'valor'].includes(q.como) && !melhor.como) melhor = { id: o.id, ...q };
  } return melhor;
}
export const POST = comErros(async (req) => {
  origem(req); await freio(req, 'mp-conferir', 30, { pagou: true }); const q = await corpoDe(req), aparelho = aparelhoDe(q.aparelho); let r;
  if (q.order_id) r = await porOrdem(q.order_id); else if (q.email) { await freio(req, 'mp-email', 6); await provarEmail(req, aparelho, q.email, q.codigo); const v = vipDoEmail(q.email); if (v) return decidir('vip', porVip(v), aparelho); r = await porEmail(q.email); }
  else if (q.token) { const id = compraDoSelo(q.token); if (VIP.test(id ?? '')) return decidir('vip', porVip(id), aparelho); if (!ORDEM.test(id ?? '')) return responder({ pago: false, motivo: 'selo' }); r = await porOrdem(id); }
  else throw new Falha('falta', 400);
  return decidir('mp', r, aparelho);
});
