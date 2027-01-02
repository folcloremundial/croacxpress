# Testes

Só o que tem a ver com a mudança. Regressão completa apenas quando o autor pedir.

## Preparar

```bash
npm ci && npm install --no-save playwright
STRIPE_SECRET_KEY=sk_test_de_mentira npm run build    # só para testes que usam dist
```

Na sessão em nuvem o Playwright e o Chromium já vêm prontos: não instale de novo. Compras, nuvem e VIP precisam do `redis-server`.

## Qual rodar (em `tools/sapo/`)

| Mudou | Rode |
|---|---|
| Qualquer coisa do jogo | `ci-jogar.mjs .` (o robô joga o começo) |
| Página, build, CSP | `testar-site.mjs`, `ci-site.mjs dist`, `testar-legal.mjs`, `testar-anuncios.mjs` |
| Pagamento, Passe, VIP | `testar-pagamentos.mjs`, `testar-passe.mjs`, `testar-vip.mjs`, `testar-codigo-compras.mjs` |
| Save | `testar-nuvem.mjs`, `testar-saves.mjs`, `salvo.mjs .` |
| Segurança, cabeçalhos, chaves | `ci-seguranca.mjs`, `testar-seguranca.mjs`, `testar-trapaca.mjs`, `testar-vigia.mjs`, `testar-antitrapaca.mjs`, `testar-antitrapaca-jogo.mjs` |
| Textos e tamanho de tela | `testar-textos.mjs`, `testar-idioma.mjs`, `testar-pilulas.mjs`, `testar-deitado.mjs` |
| Controles e som | `testar-pc-audio.mjs`, `testar-trilhas.mjs` |
| Visual e peso | `ci-fotos.mjs .`, `ci-inspetor.mjs .`, `testar-teto.mjs`, `testar-celular.mjs` |
| Um mapa | `testar-bosque`, `testar-pantano`, `testar-missao3*`, `testar-ninho`, `testar-lago`, `testar-vale-gente`... |
| Ajudantes e a trava deles | `testar-ajudantes.mjs` |

Cada arquivo explica nas primeiras linhas o que confere e quais partes aceita. `grep -m1 '^//' tools/sapo/testar-*.mjs` lista todos.

- `auditar-pes.mjs` mede só o chão que aparece embaixo do sapo. Use `TIPO=trilha`, `rampa`, `toco`, `pedra` ou `raiz`, dois por vez.
- `estresse.mjs <mapa> --grafico=0` mede no BÁSICO. Rode sozinho: outro teste ao lado estraga o tempo.
- `testar-deitado.mjs`: 12 falhas conhecidas no analógico e no pulo de toque em tela de PC (o PC não mostra os botões de toque). Já existiam antes do sapo novo.

## A bancada

`tools/sapo/bancada.mjs` abre o jogo com relógio e sorteio controlados e deixa `window.__motor`, `__ag` e `__jogo` para o teste mexer. `?debug=1` abre a tela do Passe; use `&passe=0` para não abrir.

## Cuidados

- No máximo dois navegadores pesados ao mesmo tempo. Teste longo: rode em partes e guarde a saída em arquivo.
- Falhou? Rode o mesmo teste no main antes de culpar a mudança. Nunca mude o teste para passar.
- Nenhum teste fala com a Stripe, o Mercado Pago ou o Google de verdade.

## No GitHub

- `revisao.yml`: em cada PR, robô jogador, site com CSP, fotos, inspetor, compras e segurança. Comenta no PR.
- `vigia-diaria.yml`: todo dia às 6h confere o site no ar e o main; se algo quebrar, abre uma Issue.
- `apps.yml`: em PR que mexe nos apps, monta e testa o Android e o Windows.
- Relatórios e prints ficam na branch `revisao-imagens`.
