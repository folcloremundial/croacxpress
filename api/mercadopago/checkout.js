// POST /api/mercadopago/checkout { productId, email, aparelho, useCoupon?, pedido? }: abre o pagamento no Mercado Pago (Pix, cartão, boleto) e devolve { url, ordem }.
// Preço, quantidade e descrição saem do catálogo do servidor: pedido com qualquer outro campo é recusado. A cobrança é sempre em reais: a conta é brasileira.
import { PASSE, PRODUTOS, SEM_ANUNCIOS, codigoDe, comCupom, soCampos } from '../_catalogo.js';
import { cancelarCompra } from '../_cancelar.js';
import { Falha, aparelhoDe, chaveDoPedido, comErros, corpoDe, emProducao, freio, origem, responder } from '../_comum.js';
import { abrirComCupom, contaDe, exigirCaderno } from '../_loja.js';
import { ORDEM, TESTE, emailDe, mercadoPago, referencia, referenciaDaLoja } from '../_mercadopago.js';

export const POST = comErros(async (req) => {
  const base = origem(req); await freio(req, 'mp-abrir', 12); const c = soCampos(await corpoDe(req), 'productId', 'email', 'aparelho', 'useCoupon', 'pedido'), produto = codigoDe(c.productId), prod = PRODUTOS[produto], cupom = c.useCoupon === true, loja = cupom || produto !== PASSE; aparelhoDe(c.aparelho); if (cupom && produto === SEM_ANUNCIOS) throw new Falha('cupom', 409);
  const email = emailDe(c.email), conta = contaDe(email), valor = ((cupom ? comCupom(prod.precos.BRL) : prod.precos.BRL) / 100).toFixed(2), volta = (como) => `${base}/?${produto === PASSE ? '' : 'loja=1&'}mp=${como}`; if (loja) await exigirCaderno();
  const chave = cupom ? undefined : chaveDoPedido(c.pedido, 'mp', base, c.aparelho, produto, valor, email);
  const abrir = async () => {
    const d = await mercadoPago('orders', { chave, post: {
      type: 'online', processing_mode: 'manual',   // no Checkout Pro o único valor aceito é "manual"
      total_amount: valor, external_reference: loja ? referenciaDaLoja(produto, cupom, conta) : referencia(email), description: prod.nome, payer: { email },
      items: [{ title: prod.nome, description: prod.descricao, quantity: 1, unit_price: valor }],
      config: { online: { success_url: volta('aprovado'), failure_url: volta('recusado'), pending_url: volta('pendente'), auto_return: 'approved' } },
    } });
    const url = d.checkout_url ?? d.checkout?.url ?? d.init_point; if (typeof url !== 'string' || !ORDEM.test(d.id ?? '')) throw new Falha('sem_pagina'); if (emProducao() && TESTE.test(d.id)) throw new Falha('modo_teste', 503); return { id: d.id, url };
  };
  const d = cupom ? await abrirComCupom(conta, 'mp', abrir, cancelarCompra) : await abrir(); return responder({ url: d.url, ordem: d.id });
});
