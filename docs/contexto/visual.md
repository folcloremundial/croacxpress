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
| Moradores | `js/moradores.js`, `js/bichos.js`, `*-moradores.js`, `*-gente.js` |
| Skins, chapéus, folhas do planador | `js/catalogo.js`, `js/fantasias.js`, `js/chapeus.js`, `js/especiais.js`, `js/folha.js` |
| Partículas e efeitos | `js/particulas.js`, `js/efeitos.js` |
| Qualidade gráfica | `js/graficos.js` (BÁSICO é para celular simples) |
| Casquinha das telas do menu | `js/menu.js`, `js/cartoes.js`, `js/ui.js` |
| Modelo do sapo | `assets/sapo-carteiro.glb` (gerado por `tools/sapo/montar_glb.py`) |
| Estúdio para ver modelos | `estudio.html`, `js/estudio.js` |

## Como trabalhar

1. Procure uma referência real e compare lado a lado.
2. Olhe a imagem renderizada, não só a geometria: frente, lado, 3/4, costas e tamanho de celular.
3. Prints em 360x800 e 412x915, e do PC quando mudar lá.
4. Rode `ci-fotos.mjs .` e `ci-inspetor.mjs .`.
5. Foto aprovada mudou de propósito? Mostre antes e depois ao autor. Só depois do ok atualize `teste/referencias/fotos/`, e só a foto aprovada.

Ferramentas de foto: `foto-*.mjs`, `folha-*.mjs`, `fotos-skins.mjs`. Medição: `medir-vale.mjs`, `medir-setores.mjs`, `medir-vitrine.mjs`, `testar-teto.mjs`.

Proposta esperando resposta do autor: `.claude/propostas/skins-modelagem.md`.
