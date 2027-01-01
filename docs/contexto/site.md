# Site, build e publicação

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Páginas de texto, topo, rodapé, lista de novidades | `site/paginas.mjs`, `site/wiki.mjs`, `site/site.css`, `site/icones.mjs`, `site/img/`, `site/fontes/` |
| Site em pé e jogo deitado dentro do app | `js/em-pe.js`, `js/deitado.js` |
| Quem vai para o site e quem cai direto no jogo (`/#jogar`) | `js/entrada.js` |
| Termos, Privacidade, Suporte (jogo e páginas) | `js/legal.js`, `js/legal-en.js`, `js/suporte.js` |
| Montagem do site publicado | `construir.mjs` e `construir-partes.mjs` (um arquivo por capítulo) |
| Cabeçalhos de segurança, CSP, cache | `vercel.json` |
| Página do jogo | `index.html`, `estilo.css`, `js/carregando.js` |
| Anúncios | `src/anuncios/adManager.js`, `js/anuncio-pausa.js`, `js/anuncio-site.js`, `public/ads.txt`. **Não mexer** |
| Contagem anônima de uso | `js/metrica.js`, `api/_rotas/metrica.js`, `api/_metrica.js`; painel em `api/painel.js` |
| Endereços oficiais aceitos | `src/config/officialLinks.js` |

## Como funciona

- `npm ci && npm run build` gera `dist/`. Sem chave da Stripe o Passe não abre nesse build; para testes: `STRIPE_SECRET_KEY=sk_test_de_mentira npm run build`.
- `npm run portal` gera `dist-portal/` e o ZIP dos portais: sem anúncio, compra, nuvem nem service worker.
- Só vai para `dist/` o que `construir.mjs` copia. `CLAUDE.md`, `docs/`, `.claude/`, `api/`, `tools/` e `teste/` não saem; `ci-site.mjs` confere.
- A CSP é rígida: nada de script ou estilo dentro do HTML, nem arquivo de outro site. Precisou liberar algo? Só o endereço exato, com o motivo no PR.

## A cara do site

- É a do jogo: noite do brejo, as 16 cores, moldura preta de pixel, xadrez e madeira. Papel claro só no que é papel (carta, selo, postal, fala). Nada de fundo creme, canto redondo ou sombra borrada: o autor recusou por parecer feito por IA.
- Letra de pixel (Jersey 10) em título, botão e etiqueta; Nunito no texto. As duas são livres (OFL) e ficam em `site/fontes/`.
- No celular, o topo tem logo, JOGAR AGORA e o botão do menu, que abre a gaveta com todas as páginas (`GRUPOS`). Botão tem sempre um texto só, para não colar palavras.
- As páginas falam da experiência de quem joga, **nunca** de como o jogo é feito. `testar-site.mjs` barra nome de ferramenta, motor e formato. `site/creditos.txt` é o crédito público (só o que a licença exige); `CREDITOS.md` é a lista interna.
- Figuras em WebP sem perda. Os poucos `.png` de `site/img/` são a prévia das redes sociais. Figura nova: salve com `Image.save(..., lossless=True)`.

## Publicação

- Merge no main **não** publica o site (`git.deploymentEnabled` em `vercel.json`). O autor publica à mão na Vercel. Nunca faça deploy.
- Merge no main **dispara** `build-itch.yml`, que cria uma Release com o ZIP do itch.io.
