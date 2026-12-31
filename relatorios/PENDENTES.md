# CroacXpress: o que falta corrigir (vigia de 2026-12-30)

Gerado todo dia pela vigia automática olhando o main, sem IA. Cada item tem um prompt pronto: cole no Claude Code um de cada vez.

## 1. Câmera entrando num objeto

- **O que é:** a câmera do jogo fica colada em "objetos soltos juntados (js/juntos.js juntarSoltos)" (79% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Bosque dos Vaga-lumes, x=414.7, z=12.3. Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-52878990685/01-camera-colada.png)
- **Código do achado:** `camera-colada|Bosque dos Vaga-lumes|416,12`

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "objetos soltos juntados (js/juntos.js juntarSoltos)" (79% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Bosque dos Vaga-lumes, x=414.7, z=12.3 (visto 2 vezes ali perto). Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

## 2. Câmera entrando num objeto

- **O que é:** a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (54% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Vale do Brejo, x=25.9, z=-41.7. Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-52878990685/02-camera-colada.png)
- **Código do achado:** `camera-colada|Vale do Brejo|24,-40`

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (54% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Vale do Brejo, x=25.9, z=-41.7. Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

## 3. Câmera entrando num objeto

- **O que é:** a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (43% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
- **Onde:** Vale do Brejo, x=-4.0, z=-25.9. Código provável: `js/main.js:2364`.
- **Print:** ![Câmera entrando num objeto](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-52878990685/03-camera-colada.png)
- **Código do achado:** `camera-colada|Vale do Brejo|-4,-24`

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): câmera entrando num objeto — a câmera do jogo fica colada em "peça do cenário (tronco, pedra ou casa, juntados numa malha só em js/juntos.js)" (43% da tela desenhada a menos de 1,2 m da câmera) enquanto o sapo anda por ali; o jogador vê o lado de dentro ou uma parede chapada.
Onde: Vale do Brejo, x=-4.0, z=-25.9 (visto 2 vezes ali perto). Código provável: js/main.js:2364.
O que fazer: A câmera já desvia do que tapa usando a colisão (testa, CAM_SOBE, CAM_DESCE); aqui o objeto não segurou a câmera. Descubra se falta colisor nesse objeto ou se o teste da câmera não o enxerga, e corrija só esse caso, mantendo o pontilhado e a suavidade da câmera.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

## 4. Triângulos acima do teto da skill

- **O que é:** Vale do Brejo: até 113.504 triângulos na tela num quadro (mediana 96.179); 58 de 80 medições passaram de 92.000.
- **Onde:** Vale do Brejo, x=-3.9, z=-17.4. Código provável: `js/mundo.js, js/vegetacao.js`.
- **Print:** ![Triângulos acima do teto da skill](https://raw.githubusercontent.com/folcloremundial/croacxpress/revisao-imagens/run-52878990685/04-triangulos.png)
- **Código do achado:** `triangulos|Vale do Brejo|`

```text
Leia o CLAUDE.md e a skill croacxpress-master antes de mexer, e só os arquivos citados aqui mais o que eles chamam direto.
Problema (achado pela vigia automática, vigia diária): triângulos acima do teto da skill — Vale do Brejo: até 113.504 triângulos na tela num quadro (mediana 96.179); 58 de 80 medições passaram de 92.000.
Onde: Vale do Brejo, x=-3.9, z=-17.4. Código provável: js/mundo.js, js/vegetacao.js.
O que fazer: A skill fixa 92.000 triângulos como teto absoluto. Meça o que mais pesa nesse ponto (renderer.info por grupo de malha), reduza pelo corte por distância e instâncias, sem tirar detalhe de perto nem mudar a identidade visual. Se o teto for por cena e não por quadro, diga e não mexa.
Teste só com `node tools/sapo/ci-inspetor.mjs .` (este problema tem de sumir sem aparecer outro) e `node tools/sapo/ci-fotos.mjs .` (diga quais fotos mudaram de propósito). Não rode a regressão completa. Avalie os triângulos antes e depois (teto de 92.000) e informe o diff e o resultado dos testes.
```

