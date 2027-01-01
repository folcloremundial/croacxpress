# Endereços: site e jogo

- `croacxpress.com.br`: só o site. `jogar.croacxpress.com.br`: só o jogo. É o mesmo projeto e a mesma publicação na Vercel.
- A chave é a variável `JOGO_ENDERECO` na Vercel. Vazia, site e jogo ficam juntos. `construir.mjs` a coloca no código como `__JOGO__`.
- `js/entrada.js` decide para onde cada um vai; link antigo do jogo e volta de pagamento seguem para o endereço novo.
- O progresso é guardado pelo navegador por endereço. Na primeira abertura do jogo novo, `mudanca.html` (no endereço antigo) entrega save, compras,
  opções e idioma. Acontece uma vez, nunca troca um save que já existe e nada passa pelo servidor.
- Chave nova no `localStorage` que precise ser levada: incluir na lista `LEVA` de `js/mudanca.js`.
- A entrada no save na nuvem não muda junto (o cookie é do endereço): a pessoa pede um código novo uma vez.
- Página nova no site: incluir o nome em `redirects` no `vercel.json`.
- Os apps abrem direto `jogar.croacxpress.com.br`: o endereço precisa estar no ar antes de publicar um app.
- Teste: `tools/sapo/testar-mudanca.mjs`.
