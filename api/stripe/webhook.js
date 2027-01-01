// POST /api/stripe/webhook: os avisos oficiais da Stripe. Eventos: checkout.session.completed, checkout.session.async_payment_succeeded,
// checkout.session.async_payment_failed, charge.refunded, charge.dispute.created, charge.dispute.closed.
// A assinatura prova quem mandou; mesmo assim a compra é consultada de novo na API antes de ser registrada.
import { Falha, comErros, freio, responder, textoDe } from '../_comum.js';
import { registrar } from '../_loja.js';
import { jaTratado, marcarTratado } from '../_registro.js';
import { SESSAO, assinaturaCerta, porSessao, stripe } from '../_stripe.js';

export const POST = comErros(async (req) => {
  const segredo = process.env.STRIPE_WEBHOOK_SECRET?.trim(); if (!segredo) throw new Falha('sem_segredo', 503);
  const cru = await textoDe(req, 262144); if (!assinaturaCerta(req.headers.get('stripe-signature'), cru, segredo)) { await freio(req, 'stripe-aviso', 20); throw new Falha('assinatura', 400); }
  let e; try { e = JSON.parse(cru); } catch { throw new Falha('formato', 400); } if (typeof e?.id !== 'string') throw new Falha('formato', 400); if (await jaTratado('stripe', e.id)) return responder({ ok: true, repetido: true });
  const o = e.data?.object ?? {}; let ids = [];
  if (/^checkout\.session\./.test(e.type)) ids = [o.id]; else if (/^charge\.(refunded|dispute\.)/.test(e.type) && typeof o.payment_intent === 'string') ids = ((await stripe('checkout/sessions', { get: { payment_intent: o.payment_intent, limit: '1' } }))?.data ?? []).map((s) => s.id);
  for (const id of ids) if (SESSAO.test(id ?? '')) { const r = await porSessao(id); if (r.como && r.como !== 'aberta') await registrar('stripe', r); }
  await marcarTratado('stripe', e.id); return responder({ ok: true });
});
