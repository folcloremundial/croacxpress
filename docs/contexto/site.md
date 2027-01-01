# Site, build e publicação

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Páginas de texto, topo, rodapé, lista de novidades | `site/paginas.mjs`, `site/wiki.mjs`, `site/site.css`, `site/img/` |
| Site em pé e jogo deitado dentro do app | `js/em-pe.js`, `js/deitado.js` |
| Quem vai para o site e quem cai direto no jogo (`/#jogar`) | `js/entrada.js` |
| Termos, Privacidade, Suporte (jogo e páginas) | `js/legal.js`, `js/legal-en.js`, `js/suporte.js` |
| Montagem do site publicado | `construir.mjs` e `construir-partes.mjs` (um arquivo por capítulo) |
| Cabeçalhos de segurança, CSP, cache | `vercel.json` |
| Página do jogo | `index.html`, `estilo.css`, `js/carregando.js` |
| Anúncios | `src/anuncios/adManager.js`, `js/anuncio-pausa.js`, `js/anuncio-site.js`, `public/ads.txt`. **Não mexer** |
| Contagem anônima de uso | `js/metrica.js`, `api/metrica.js`, `api/_metrica.js`; painel em `api/painel.js` |
| Endereços oficiais aceitos | `src/config/officialLinks.js` |

## Como funciona

- `npm ci && npm run build` gera `dist/`. Sem chave da Stripe o Passe não abre nesse build; para testes: `STRIPE_SECRET_KEY=sk_test_de_mentira npm run build`.
- `npm run portal` gera `dist-portal/` e o ZIP dos portais: sem anúncio, compra, nuvem nem service worker.
- Só vai para `dist/` o que `construir.mjs` copia. `CLAUDE.md`, `docs/`, `.claude/`, `api/`, `tools/` e `teste/` não saem; `ci-site.mjs` confere.
- A CSP é rígida: nada de script ou estilo dentro do HTML, nem arquivo de outro site. Precisou liberar algo? Só o endereço exato, com o motivo no PR.

## Publicação

- Merge no main **não** publica o site (`git.deploymentEnabled` em `vercel.json`). O autor publica à mão na Vercel. Nunca faça deploy.
- Merge no main **dispara** `build-itch.yml`, que cria uma Release com o ZIP do itch.io.
