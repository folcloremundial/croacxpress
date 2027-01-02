# Site, build e publicação

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Páginas de texto, topo, rodapé, lista de novidades | `site/paginas.mjs`, `site/wiki.mjs`, `site/site.css`, `site/icones.mjs`, `site/img/`, `site/fontes/` |
| Movimento das páginas (só do site, nunca do jogo nem dos portais) | `js/site-vivo.js`, chamado pelo `js/em-pe.js` depois que a página abriu; regras no fim de `site/site.css` |
| Imagem de abertura, beiradas de pixel e sapinho do topo | `tools/sapo/gravar-abertura-site.mjs` grava em `site/img/` |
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

## A abertura e o movimento

- A abertura (`inicio.abre`) é uma cena do jogo em cinco camadas (`abre-{celular,largo}-{ceu,morros,cartas,sapo,frente}.webp`) e uma imagem pronta (`abre-celular.webp`, `abre-largo.webp`), que aparece primeiro. As camadas só tomam o lugar dela depois que a página carregou. `abre-largo.png` é a prévia das redes sociais. Mudou o sapo ou o Vale? Rode a ferramenta de novo.
- A imagem pronta é gravada em dobro de propósito: o navegador mede a imagem principal pelo tamanho do arquivo.
- Sete técnicas: bloco que se abre em xadrez e beiradas de pixel; cortina em xadrez entre páginas (`@view-transition`; navegador sem isso só troca de página); profundidade na abertura; cartões em fila, barra do topo com o sapinho e números que contam; vaga-lume do mouse e anel de água do toque; carrossel com setas e cena grande (`ampliar()`, `SETAS`); respostas de botão, menu e "Copiado!".
- Regras: só `transform` e `opacity` (a cortina entre páginas usa máscara, sobre uma foto da tela); um relógio só, que dorme parado; nada por cima, por baixo ou dentro de `.anuncio`; até uns 10 KB (4,5 KB comprimido); tudo desligado com "reduzir movimento"; sem JavaScript a página fica inteira e sem botão morto.
- O sapo do site é tirado do modelo do jogo, em tiras de quadros: `gestos-sapo.mjs` (os gestos), `gravar-sapinho-site.mjs` (cortina, barra de leitura, rodapé) e `gravar-abertura-site.mjs` (piscada com o quepe e coaxo da abertura; as janelas ficam em `JANELA`, em `js/site-vivo.js`). Usam `encena`, de `js/sapo.js`. Não redesenhe à mão.
- O trailer ("Veja o jogo") é filmado no motor: `gravar-trailer.mjs <deitado|em-pe> <pasta> <vale|ninho|bosque>` grava as cenas e `montar-trailer.mjs` corta, põe os nomes e a trilha e escreve `site/videos/` e a capa. Os cortes são secos e caem na batida da canção "Passeio no Brejo" (96 por minuto); as poucas passagens são do jogo e em degraus (`passagens_trailer.py`: envelope com carimbo, vitória-régia com o sapo, xadrez de cartas). Nada de esmaecer, zoom suave, desfoque ou deslizar liso: o dono recusou. O do site tem 640x360, a tela do jogo, e é o navegador que amplia em pixel: cabe em 3 MB sem borrar. Só baixa quando aparece, começa mudo e fica fora do `sw.js`. O em pé, para postar, sai fora do repositório.
- O CSS vem antes da letra no `<head>`, e a letra provisória (`Espera`) tem as alturas da Nunito: assim nada muda de lugar.

## Publicação

- Merge no main **não** publica o site (`git.deploymentEnabled` em `vercel.json`). O autor publica à mão na Vercel. Nunca faça deploy.
- Merge no main **dispara** `build-itch.yml`, que cria uma Release com o ZIP do itch.io.
