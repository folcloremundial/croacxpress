# Visual e skills

**Tudo que é visual é da sessão principal.** Leia antes a skill `.claude/skills/croacxpress-master/SKILL.md` inteira.

## O estilo

- Pixel-art 3D retrô: paleta do PICO-8, dois tons por face com xadrez na passagem, pixel grande.
- Toda textura com `THREE.NearestFilter`. Nada de textura lisa ou borrada.
- Nada provisório: peça nova nasce com o mesmo volume e detalhe do resto.
- No máximo **92.000 triângulos** na tela. Meça antes e depois.

## Onde está cada coisa

| Assunto | Arquivos |
|---|---|
| Paleta, materiais, água, xadrez | `js/material.js` |
| Peças e formas comuns | `js/geo.js`, `js/moldes.js`, `js/natureza.js`, `js/enfeites.js` |
| Moradores | `js/moradores.js`, `js/bichos.js` (esqueleto), `js/primeiros.js` (Chefe, Luminho, Mariposa, Aranha, Preguiça), `*-moradores.js`, `*-gente.js` |
| Chão | desenho em `js/chao.js`; de perto, `js/material.js` (bloco CHAO) quebra os quadrados grandes em fios, sem triângulo nem textura a mais |
| Skins, chapéus, folhas do planador | `js/catalogo.js`, `js/fantasias.js`, `js/chapeus.js`, `js/especiais.js`, `js/folha.js` |
| Partículas e efeitos | `js/particulas.js`, `js/efeitos.js` |
| Qualidade gráfica | `js/graficos.js` (BÁSICO é para celular simples) |
| Casquinha das telas do menu | `js/menu.js`, `js/cartoes.js`, `js/ui.js` |
| Modelo do sapo | `assets/sapo-carteiro.glb` e `assets/manchas.json`, gerados por `tools/sapo/esculpir_sapo.py` sobre o modelo de `montar_glb.py` |
| Deus Sapo (Vale, Ninho e avisos) | `js/deus-sapo.js` + `assets/deus-sapo.glb`, gerado por `tools/sapo/deus-sapo/esculpir.mjs`. Modelo único no jogo: nunca reaproveitar peça de outro personagem. Boca fechada, barba de raízes, galhos com poucas flores, olhos azuis, movimento lento. No menu é a silhueta em `js/menu.js` |
| Patas, pose e andar do sapo | `js/pernas.js`, `js/sapo.js`, `js/marcha.js`; no menu, `js/menu-sapo.js` |
| Estúdio para ver modelos | `estudio.html`, `js/estudio.js` |

## Moradores: regras

- Todo morador tem três níveis de detalhe: `nivel(...)` de `moldes.js` e `comNiveis(...)` de `bichos.js`.
- O que fica no chão (banquinho, novelo, lápis) vai no osso `chao`: não gira nem pula com o dono. Quem vira o corpo todo passa `chao: -giro` ao posar.
- Pele de `malha(...)` só dobra se receber os pesos. Sem eles, o que está preso na cabeça se descola (era o defeito do Seu Jaca).

## Sapo carteiro: regras

- O esqueleto é o antigo: mesmos ossos, nomes e animações. Skins, chapéus e co-op dependem dele; não troque.
- O corpo é esculpido: `python3 tools/sapo/esculpir_sapo.py <modelo antigo> assets/sapo-carteiro.glb assets/manchas.json`. O modelo antigo sai de `git show f46e9bb:assets/sapo-carteiro.glb`.
- As patas são desenhadas entre os ossos (`pernas.js`). `encurtarPatas` encolhe coxa, canela e braço uma vez, ao carregar. Mudou o tamanho da pata? Confira a escalada (`PASSADA` e `ALTO_MAO` em `sapo.js`): com braço curto e passo longo a mão escorrega no tronco.
- Parado, ele senta agachado: coxas em Z, mãos à frente do peito, só o papo respira. Andar é em pulinhos; bem devagar, arrasta. A altura do pulinho é só desenho: a física não muda.
- Azul só na lateral da barriga e na face de dentro da coxa. Com o joelho fechado, o da coxa some (`abre`, em `material.js`).
- A alça da bolsa some com qualquer fantasia (`s.alca`), e o papo toma a cor da roupa (`s.corPapo`).
- O sapo é facetado como os moradores: `facetas` (`js/liso.js`) dá uma luz só para cada plano, sem sombra suave. Até 2 tons por face, xadrez só na passagem. Mancha, lateral azul e malha da perna andam em pixel grande (`TEXEL`, em `material.js`).
- Sem contorno preto: nenhum outro modelo do jogo tem. O que destaca o sapo na grama é a cor da bolsa (laranja) e do quepe (azul).
- `s.encena` (em `sapo.js`) deixa as ferramentas de gravação mexerem nos ossos. O jogo não usa.
- Ver o sapo: `folha-sapo.mjs` (6 vistas) e `estudio.html?modo=parado|andar|arrastar|pulinho|alto|nado`.

## Como trabalhar

1. Procure uma referência real e compare lado a lado.
2. Olhe a imagem renderizada, não só a geometria: frente, lado, 3/4, costas e tamanho de celular.
3. Prints em 360x800 e 412x915, e do PC quando mudar lá.
4. Rode `ci-fotos.mjs .` e `ci-inspetor.mjs .`.
5. Foto aprovada mudou de propósito? Mostre antes e depois ao autor. Só depois do ok atualize `teste/referencias/fotos/`, e só a foto aprovada.

Ferramentas de foto: `foto-*.mjs`, `folha-*.mjs`, `fotos-skins.mjs`. Medição: `medir-vale.mjs`, `medir-setores.mjs`, `medir-vitrine.mjs`, `testar-teto.mjs`.

Proposta esperando resposta do autor: `.claude/propostas/skins-modelagem.md`.
