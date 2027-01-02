# Jogo

## Onde está cada coisa

| Assunto | Arquivos |
|---|---|
| Ligação de tudo, laço do jogo, salvar, menus, ações | `js/main.js` (`montarMenu`, `salvar`, `migrarSave`, `avisar`, `prepararMapa`) |
| Sapo: pele, pulo, nado, escalada, voo | `js/sapo.js`, `js/planador.js`, `js/marcha.js`, `js/pernas.js`; números em `src/config/fisica.js` |
| Colisão e chão | `js/colisao.js`, `js/terreno.js` (altura), `js/chao.js` (pintura) |
| Controles | `js/controle.js` (toque e teclado), `js/teclas.js` (nome da tecla no PC), `js/deitado.js` (gira a tela em pé) |
| Interface, letras, botões, balões | `js/ui.js`, `js/menu.js`, `js/menu-sapo.js`, `js/opcoes.js`, `js/icones.js` |
| Textos em inglês | `js/ingles.js` (dicionário), `js/idioma.js` |
| Som e música | `js/som.js` (tudo sintetizado), `js/trilha.js`, `js/vozes-skin.js` |
| Água, clima, plantas | `js/agua.js`, `js/aguaMalha.js`, `js/clima.js`, `js/vegetacao.js`, `js/mato.js` |
| Loja do jogo, skins, moedas | `js/loja.js`, `js/catalogo.js`, `js/economia.js`, `js/skins.js`, `js/especiais.js` (míticas) |
| Anti-trapaça | `src/security/antiCheat.js`, `src/security/fisica.js` |

## Os mapas

| Capítulo | Mapa | Arquivos |
|---|---|---|
| Treino | Pátio | `patio.js`, `treino.js`, `quintal.js` |
| 1 | Vale do Brejo | `mundo.js`, `vila.js`, `moradores.js`, `vale-*.js`, `entregas.js` |
| 2 | Bosque dos Vaga-lumes | `bosque*.js`, `mata-*.js`, `cap2-mata.js` |
| 3 | Pântano dos Sapos Mudos | `pantano*.js`, `anel-lugares.js`, `cap3*.js` |
| 4 | Serra do Eco | `serra*.js`, `cap4*.js` |
| 5 | Ninho das Nuvens | `ninho*.js`, `cap5*.js`, `parte-nuvens.js` |
| 6 | Lago Real | `lago*.js`, `cap6*.js`, `noturno.js` |
| Casa | Sala do sapo | `casa.js`, `moradia.js`, `receitas.js`, `comidas.js`, `banho.js` |

Os mapas 2 a 6 são montados só quando o jogador entra (`js/sob-demanda.js`, `js/partes.js`, `parte-*.js`). Capítulos 3 a 6 pedem o Passe.

## Direção por pistas (no lugar da seta)

- `js/pistas-dados.js`: endereços, placas, os 9 mistérios, regras da bússola e da névoa do mapa (sem three.js). `js/pistas.js`: a lógica. `js/misterios-cena.js`: as peças 3D e as figuras. `js/bussola.js`: bússola, carta e mapa na tela.
- A carta da vez fica a mesma até ser entregue (`pistas.escolher`). A seta e a luz amarela só existem no MODO FÁCIL (`opc.facil`).
- Um mistério só entra na bússola depois da primeira pista; no máximo 2 por vez; a faixa estreita com as pistas (`larguraMisterio`).
- O progresso fica em `est.mist` (`feitos`, `pistas`, `fixo`, `mapa`, `mapaB`) e vale para os dois no co-op. O mapa é um texto curto por linha porque o co-op descarta textos com mais de 80 letras.
- Brilho e vaga-lume de `pistas.js` usam um acaso próprio: gastar `Math.random` ali muda o pulinho do sapo.
- Teste: `node tools/sapo/testar-direcao.mjs . [cap1|cap2|facil|regras|misterios]` (sem parte, roda todas).

## Armadilhas

- A cena é desenhada numa grade pequena e ampliada (pixel grande). Medida de tela é em pixels dessa grade, não do aparelho (`js/tela.js`).
- O jogo é sempre deitado. Com o celular em pé, o CSS gira tudo 90 graus e o toque é convertido.
- Frase nova: escreva em português no lugar dela e em inglês em `js/ingles.js`. A fonte de pixel só tem as letras de `js/ui.js`.
- A colisão segue o formato desenhado. Telhado e rampa usam a inclinação real, nunca uma caixa.
- Anti-trapaça: pulo, velocidade ou posição fora do normal trava o jogo. Mecânica nova que move o sapo precisa avisar a guarda (`testar-vigia.mjs`).
- Modos de teste (`?debug=1`, `?pantano=1`...) saem do jogo publicado: `construir.mjs` apaga as chaves pelo nome. Não renomeie `TESTES`, `depurar`, `testePantano` nem `testeSerra`.
- `js/veloz.js` troca contas do motor por versões mais rápidas que dão exatamente o mesmo número.

## Rodar

`python3 -m http.server` nesta pasta e abrir `/?debug=1`. Nos testes, use a bancada (`docs/contexto/testes.md`).
