// POST /api/mercadopago/webhook?data.id=...&type=order: os avisos do Mercado Pago (evento "Order (Mercado Pago)").
// A assinatura cobre só o código da order, o do pedido e a hora: nada do corpo é usado. A situação e o valor vêm da consulta à API.
import { Falha, comErros, freio, responder, textoDe } from '../_comum.js';
import { assinaturaCerta, ORDEM, porOrdem } from '../_mercadopago.js';
import { registrar } from '../_loja.js';
import { jaTratado, marcarTratado } from '../_registro.js';

export const POST = comErros(async (req) => {
  const segredo = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim(); if (!segredo) throw new Falha('sem_segredo', 503);
  await textoDe(req, 262144); const id = new URL(req.url).searchParams.get('data.id') ?? '', cab = req.headers.get('x-signature'), pedido = req.headers.get('x-request-id') ?? '';
  if (!assinaturaCerta(cab, id, pedido, segredo)) { await freio(req, 'mp-aviso', 20); throw new Falha('assinatura', 401); }
  const ordem = id.toUpperCase(), aviso = `${ordem}:${pedido}`; if (!ORDEM.test(ordem)) return responder({ ok: true, fora: true }); if (await jaTratado('mp', aviso)) return responder({ ok: true, repetido: true });
  const r = await porOrdem(ordem); if (r.como && r.como !== 'aberta') await registrar('mp', r); await marcarTratado('mp', aviso); return responder({ ok: true });
});
