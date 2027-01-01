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
| Modelo do sapo | `assets/sapo-carteiro.glb` (gerado por `tools/sapo/montar_glb.py`) |
| Estúdio para ver modelos | `estudio.html`, `js/estudio.js` |

## Moradores: regras

- Todo morador tem três níveis de detalhe: `nivel(...)` de `moldes.js` e `comNiveis(...)` de `bichos.js`.
- O que fica no chão (banquinho, novelo, lápis) vai no osso `chao`: não gira nem pula com o dono. Quem vira o corpo todo passa `chao: -giro` ao posar.
- Pele de `malha(...)` só dobra se receber os pesos. Sem eles, o que está preso na cabeça se descola (era o defeito do Seu Jaca).

## Como trabalhar

1. Procure uma referência real e compare lado a lado.
2. Olhe a imagem renderizada, não só a geometria: frente, lado, 3/4, costas e tamanho de celular.
3. Prints em 360x800 e 412x915, e do PC quando mudar lá.
4. Rode `ci-fotos.mjs .` e `ci-inspetor.mjs .`.
5. Foto aprovada mudou de propósito? Mostre antes e depois ao autor. Só depois do ok atualize `teste/referencias/fotos/`, e só a foto aprovada.

Ferramentas de foto: `foto-*.mjs`, `folha-*.mjs`, `fotos-skins.mjs`. Medição: `medir-vale.mjs`, `medir-setores.mjs`, `medir-vitrine.mjs`, `testar-teto.mjs`.

Proposta esperando resposta do autor: `.claude/propostas/skins-modelagem.md`.
