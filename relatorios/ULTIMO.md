<!-- vigia-diaria-croacxpress -->
## 🐸 Vigia diária: ✅ tudo funcionando

O jogo no ar, a loja, os anúncios e o código do main passaram em todas as conferências de hoje.

<details><summary><b>Site no ar (croacxpress.com.br): ✅ tudo funcionando</b></summary>

- ✅ **Jogo no ar:** 10 conferência(s) ok
- ✅ **Loja e painel:** 5 conferência(s) ok
- ✅ **Anúncios:** 3 conferência(s) ok

Tempo: 31 s.

</details>

<details><summary><b>Robô jogador: ✅ jogou o treino e o começo do capítulo 1 sem erro</b></summary>

| | Etapa | Detalhe |
|---|---|---|
| ✅ | jogo novo abre e entra no treino | zona patio, fase tutorial |
| ✅ | 1 andar até a placa (teclado) |  |
| ✅ | 2 girar a câmera (dedo na metade direita) |  |
| ✅ | 3 pulinhos nas 4 pedras | pedras 4/4 |
| ✅ | 4 atravessar o capim (teclado) |  |
| ✅ | 5 pulo alto no caixote |  |
| ✅ | 6 mega pulo (segurar Espaço) | 1 tentativa(s) |
| ✅ | 7 subir o muro e pegar o envelope |  |
| ✅ | 8 pular do alto do muro e rolar (toque na direita) | rolou, 1 tentativa(s) |
| ✅ | 9 quicar no cogumelo | quiques 2/2 |
| ✅ | 10 comer 3 moscas (língua, tecla F) | moscas 3/3 |
| ✅ | 11 coaxar perto do pote (tecla C) |  |
| ✅ | 12 treinar (fala do chefe) |  |
| ✅ | 13 nadar até a carta da lagoinha |  |
| ✅ | 14 entregar a carta na caixa (teclado) | moedas 0 → 10 |
| ✅ | 15 trocar o chapéu |  |
| ✅ | 16 abrir a pausa e voltar |  |
| ✅ | 17 diploma e fim do treino | fase cartas |
| ✅ | sair pelo portão e chegar no Vale | zona vale |
| ✅ | capítulo 1: entregar as 2 primeiras cartas do Vale | 2/2 entregues (DONA LESMA, SEU TATU), moedas 10 → 40 |
| ✅ | o jogo continua rodando no Vale (10 s) | relógio do jogo andou 10.0 s |
| ✅ | console do navegador sem erros |  |

Tempo: 19 s.

</details>

<details><summary><b>Vigia visual: ✅ tudo igual às fotos aprovadas</b></summary>

- ✅ **Fotos iguais às aprovadas:** 28 de 28
- ✅ **Movimento do sapo (andar, pulo alto, nado):** andar igual (maior diferença 0.0 mm); pulo-alto igual (maior diferença 0.0 mm); nadar igual (maior diferença 0.0 mm)

Tempo: 74 s.

</details>

<details><summary><b>Inspetor: ⚠️ nenhum problema novo, 4 pendente(s) já conhecido(s)</b></summary>

Procura defeito sem precisar de foto aprovada: copa solta, câmera entrando em objeto ou tapada, sapo preso ou atravessando o chão, triângulos acima de 92.000, textura sem NearestFilter, arquivo faltando e erro no console. Cada item traz o prompt pronto para o Code.

#### 1. ⚠️ Câmera entrando num objeto (já conhecido)

- **O que é:** a câmera do jogo fica colada em "objetos soltos juntados (js/juntos.js juntarSoltos)" (79% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Bosque dos Vaga-lumes, x=414.7, z=12.3 (2 vezes ali perto). Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-53003785418/01-camera-colada.png)

<details><summary>Prompt pronto para o Code</summary>

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "objetos soltos juntados (js/juntos.js juntarSoltos)" (79% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Bosque dos Vaga-lumes, x=414.7, z=12.3 (visto 2 vezes ali perto). Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

</details>

#### 2. ⚠️ Câmera entrando num objeto (já conhecido)

- **O que é:** a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (54% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Vale do Brejo, x=25.9, z=-41.7. Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-53003785418/02-camera-colada.png)

<details><summary>Prompt pronto para o Code</summary>

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (54% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Vale do Brejo, x=25.9, z=-41.7. Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

</details>

#### 3. ⚠️ Câmera entrando num objeto (já conhecido)

- **O que é:** a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (43% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Vale do Brejo, x=-4.0, z=-25.9 (2 vezes ali perto). Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-53003785418/03-camera-colada.png)

<details><summary>Prompt pronto para o Code</summary>

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (43% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Vale do Brejo, x=-4.0, z=-25.9 (visto 2 vezes ali perto). Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

</details>

#### 4. ⚠️ Triângulos acima do teto da skill (já conhecido)

- **O que é:** Vale do Brejo: até 113.504 triângulos na tela num quadro (mediana 96.179); 58 de 80 medições passaram de 92.000.
- **Onde:** Vale do Brejo, x=-3.9, z=-17.4. Código provável: `js/mundo.js, js/vegetacao.js`.
- **Print:** ![Triângulos acima do teto da skill](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-53003785418/04-triangulos.png)

<details><summary>Prompt pronto para o Code</summary>

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): triângulos acima do teto da skill — Vale do Brejo: até 113.504 triângulos na tela num quadro (mediana 96.179); 58 de 80 medições passaram de 92.000.
Onde: Vale do Brejo, x=-3.9, z=-17.4. Código provável: js/mundo.js, js/vegetacao.js.
O que fazer: A skill fixa 92.000 triângulos como teto absoluto. Meça o que mais pesa nesse ponto (renderer.info por grupo de malha), reduza pelo corte por distância e instâncias, sem tirar detalhe de perto nem mudar a identidade visual. Se o teto for por cena e não por quadro, diga e não mexa.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

</details>

Tempo: 247 s.

</details>

<details><summary><b>Compras (Stripe e Mercado Pago simulados, sem cobrar nada): ✅ 106 conferências ok</b></summary>

- ✅ Preços, compra aberta, moedas entregues uma vez só pelo aviso do pagamento, cupom de uso único, devolução, roupa em até 3 aparelhos e o jogo pronto comprando de ponta a ponta.

Tempo: 29 s.

</details>

<details><summary><b>Revisor de segurança: ✅ nada grave</b></summary>

- ✅ **Chaves e senhas:** 5 conferência(s) ok
- ✅ **Avisos de pagamento (Stripe e Mercado Pago):** 9 conferência(s) ok
- ✅ **Painel de números:** 5 conferência(s) ok
- ✅ **CSP e cabeçalhos:** 5 conferência(s) ok
- ✅ **Dependências:** 2 conferência(s) ok

Este PR não mexe em arquivo sensível (pagamento, servidor, CSP, save, trava).

</details>

Fotos e relatórios completos: [rodada](https://github.com/folcloremundial/croacxpress/actions/runs/53003785418) (em Artifacts). Relatórios guardados na branch `revisao-imagens`, pasta `relatorios/` (o Code lê a lista do que falta em `relatorios/PENDENTES.md`). Gerado pela revisão automática, sem IA e sem custo.