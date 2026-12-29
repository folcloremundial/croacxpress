// GET  /api/create-checkout: os preços oficiais, para a tela do passe.
// POST /api/create-checkout { productId, aparelho, moeda?, email?, useCoupon? }: abre o pagamento e devolve { url } da página segura da Stripe.
// Preço e quantidade só existem aqui: pedido com qualquer outro campo é recusado. O passe sem cupom não precisa de e-mail; o resto precisa, e é só em reais.
import { PASSE, PRODUTOS, SEM_ANUNCIOS, codigoDe, comCupom, soCampos } from './_catalogo.js';
import { Falha, aparelhoDe, comErros, corpoDe, emProducao, freio, origem, responder } from './_comum.js';
import { cancelarCompra } from './_cancelar.js';
import { abrirComCupom, contaDe, exigirCaderno } from './_loja.js';
import { emailDe } from './_mercadopago.js';
import { temRegistro } from './_registro.js';
import { modoReal, stripe } from './_stripe.js';

export const GET = comErros(async () => responder({ real: modoReal(), registro: temRegistro(), precos: Object.fromEntries(Object.entries(PRODUTOS[PASSE].precos).map(([moeda, valor]) => [moeda, { moeda, valor }])) }, 200, 'public, s-maxage=300'));
export const POST = comErros(async (req) => {
  const base = origem(req); await freio(req, 'stripe-abrir', 12); const c = soCampos(await corpoDe(req), 'productId', 'aparelho', 'moeda', 'email', 'useCoupon'), produto = codigoDe(c.productId), prod = PRODUTOS[produto], aparelho = aparelhoDe(c.aparelho), cupom = c.useCoupon === true, loja = cupom || produto !== PASSE;
  const moeda = c.moeda ?? (loja ? 'BRL' : undefined); if (typeof moeda !== 'string' || !Object.hasOwn(prod.precos, moeda) || (cupom && moeda !== 'BRL')) throw new Falha('moeda', 400); if (cupom && produto === SEM_ANUNCIOS) throw new Falha('cupom', 409);
  const email = loja ? emailDe(c.email) : null, conta = loja ? contaDe(email) : null; if (emProducao() && !modoReal()) throw new Falha('modo_teste', 503); if (loja) await exigirCaderno();
  const L = 'line_items[0][price_data]', valor = prod.precos[moeda];
  const abrir = async () => {
    const s = await stripe('checkout/sessions', { post: { mode: 'payment', ...(prod.stripe ? { [`${L}[product]`]: prod.stripe } : { [`${L}[product_data][name]`]: prod.nome, [`${L}[product_data][description]`]: prod.descricao }), [`${L}[currency]`]: moeda.toLowerCase(), [`${L}[unit_amount]`]: String(cupom ? comCupom(valor) : valor), 'line_items[0][quantity]': '1', locale: 'auto', client_reference_id: aparelho,
      ...(loja && { customer_email: email, 'metadata[loja]': 'croac1', 'metadata[produto]': produto, 'metadata[conta]': conta, 'metadata[cupom]': cupom ? '1' : '0' }), success_url: `${base}/?${produto === PASSE ? '' : 'loja=1&'}session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${base}/` } });
    if (!s?.url) throw new Falha('sem_pagina'); return s;
  };
  const s = cupom ? await abrirComCupom(conta, 'stripe', abrir, cancelarCompra) : await abrir(); return responder({ url: s.url, ...(loja && { compra: s.id }) });
});
