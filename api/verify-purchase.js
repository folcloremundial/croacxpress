// POST /api/verify-purchase { aparelho, session_id | email (+ codigo) | token }: a compra existe, está paga e no valor certo? Quem responde é a Stripe, sempre.
// presente: true (o save na nuvem acabou de confirmar o e-mail): só olha a lista VIP, sem procurar compra.
// Pago: devolve o selo do passe para este aparelho. Não existe por GET: e-mail e selo ficariam escritos nos registros do servidor.
import { PASSE } from './_catalogo.js';
import { Falha, aparelhoDe, comErros, corpoDe, freio, origem, responder } from './_comum.js';
import { compraDoSelo, decidir } from './_selo.js';
import { SESSAO, porSessao, situacao, stripe } from './_stripe.js';
import { VIP, porVip, vipDoEmail } from './_vip.js';
import { provarEmail } from './_nuvem.js';

const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
async function porEmail(texto) {
  const email = String(texto).trim(); if (email.length > 200 || !EMAIL.test(email)) throw new Falha('email', 400); let melhor = { id: null, como: null };
  for (const e of new Set([email, email.toLowerCase()])) for (let depois = null, k = 0; k < 5; k++) {
    const l = await stripe('checkout/sessions', { get: [['customer_details[email]', e], ['limit', '100'], ['expand[]', 'data.line_items'], ['expand[]', 'data.payment_intent.latest_charge'], ...(depois ? [['starting_after', depois]] : [])] });
    for (const s of l?.data ?? []) { if (s.customer_details?.email?.toLowerCase() !== email.toLowerCase()) continue; const q = await situacao(s); if (q.produto !== PASSE) continue; if (q.como === 'pago') return { id: s.id, ...q }; if (q.como && q.como !== 'aberta' && !melhor.como) melhor = { id: s.id, ...q }; }
    if (!l?.has_more) break; depois = l.data.at(-1).id;
  } return melhor;
}
export const POST = comErros(async (req) => {
  origem(req); await freio(req, 'stripe-conferir', 30, { pagou: true }); const q = await corpoDe(req), aparelho = aparelhoDe(q.aparelho); let r;
  if (q.session_id) r = await porSessao(q.session_id); else if (q.email) { await freio(req, 'stripe-email', 6); await provarEmail(req, aparelho, q.email, q.codigo); const v = vipDoEmail(q.email); if (v) return decidir('vip', porVip(v), aparelho); if (q.presente === true) return responder({ pago: false, motivo: 'nao_achei' }); r = await porEmail(q.email); }
  else if (q.token) { const id = compraDoSelo(q.token); if (VIP.test(id ?? '')) return decidir('vip', porVip(id), aparelho); if (!SESSAO.test(id ?? '')) return responder({ pago: false, motivo: 'selo' }); r = await porSessao(id); }
  else throw new Falha('falta', 400);
  return decidir('stripe', r, aparelho);
});
