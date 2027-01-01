# Pagamentos

**Só a sessão principal mexe aqui.** Preço, catálogo e `VIP_EMAILS` só mudam com pedido do autor. Nunca use chave real em teste nem escreva na Stripe de verdade sem o ok dele.

## Onde está cada coisa

| Assunto | Arquivos |
|---|---|
| Produtos e preços que valem | `api/_catalogo.js` (em centavos) |
| Preços mostrados até o servidor responder | `src/config/passe.js`, `src/config/loja.js` |
| Stripe | `api/create-checkout.js` (abrir), `api/verify-purchase.js` (conferir), `api/stripe/webhook.js`, `api/_stripe.js` |
| Mercado Pago | `api/mercadopago/{checkout,verify,webhook}.js`, `api/_mercadopago.js` |
| Entrega da loja, cupom, moedas | `api/loja.js`, `api/_loja.js` |
| Selo assinado do Passe e recibos | `api/_selo.js` |
| E-mails VIP | `api/_vip.js` (a lista só existe na Vercel) |
| No aparelho | `src/passe/passe.js`, `src/passe/telaPasse.js`, `src/loja/recibos.js`, `src/loja/telaPagar.js` |
| Trava parental | `js/trava.js` |

## O caminho de uma compra

1. O jogo manda só o **código** do produto. O servidor põe o preço e abre a página da loja.
2. Na volta, o jogo manda o código da compra. O servidor **pergunta à Stripe ou ao Mercado Pago** se está paga e no valor certo.
3. Pago: o Passe recebe um selo assinado (`P2...`) e a loja um recibo (`L1...`), presos ao aparelho. O jogo confere a assinatura com a chave pública.
4. O aviso oficial (webhook) registra a compra mesmo que a pessoa feche a página. Ele tem assinatura e cada aviso é tratado uma vez (`jaTratado`, `marcarTratado`).
5. JÁ COMPREI: código de 6 números no e-mail (`provarEmail`) e as compras voltam.

## Regras que não podem quebrar

- Nada do que vem do aparelho prova pagamento. Endereço de volta também não.
- Moedas saem uma vez por compra (`levarMoedas`, `SET NX`). Repetir o pedido devolve o mesmo recibo.
- O cupom de 50% é único por conta e só cabe um pagamento aberto com ele.
- Sem o caderno (Redis): o Passe pago continua valendo; moedas, cupom e código por e-mail param ("falha fechado").
- O Passe e os recibos ficam fora do save: NOVO JOGO não apaga compra.
- Compra pode ficar em 3 aparelhos. VIP não tem limite.

## Nomes das variáveis na Vercel (nunca os valores)

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `PASSE_SEGREDO`, `VIP_EMAILS`, e as do Redis (`STORAGE_KV_REST_API_URL` e `_TOKEN`).
Trocar `PASSE_SEGREDO` (ou a chave da Stripe, se ele não existir) invalida os selos já entregues até a próxima conferência.

## Testes

`testar-pagamentos.mjs`, `testar-passe.mjs`, `testar-vip.mjs`, `testar-codigo-compras.mjs`, `testar-trava.mjs`. Lojas de mentira e Redis de verdade (precisa do `redis-server`).
`testar-passe.mjs` já falhava em 5 itens no main em 31/12/2026: compare com o main antes de culpar sua mudança.

## Ponto fraco conhecido

Na volta da Stripe, o Passe pergunta uma vez só (`passe.porSessao` em `js/main.js`). Se a internet falhar nesse segundo, a pessoa precisa usar JÁ COMPREI. A correção está prevista no PR de segurança.
