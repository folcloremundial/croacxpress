# CroacXpress: leia isto primeiro, em toda sessão

Jogo 3D de exploração (o sapo carteiro) em `croacxpress.com.br`, com site, loja, save na nuvem, co-op e apps. HTML e módulos JS sem framework, three.js em `vendor/`, rotas de servidor em `api/` (Vercel), dados no Upstash Redis.
Este repositório é **público**: nada de senha, chave, e-mail de pessoa ou lista VIP em arquivo, commit, PR ou print.

## 1. Como trabalhar: contexto em camadas

1. Leia este arquivo.
2. Leia **só** o `docs/contexto/<assunto>.md` da tarefa (tabela abaixo). Abra outro apenas quando a tarefa encostar nele.
3. Procure antes de abrir: `grep -rn` pelo sintoma, pelo texto que aparece na tela, pelo código do erro ou pelo nome da função.
4. Leia só o trecho achado e o que ele chama. Nunca varra pastas nem leia um arquivo grande inteiro sem motivo.
5. Faça a menor mudança que resolve a causa, teste só o que mudou e revise o diff.
6. Mudou como algo funciona? Atualize o `docs/contexto` do assunto no mesmo PR.

Cuidado com as linhas: muitas têm centenas de letras. Use `grep -n ... | cut -c1-200` ou `grep -o '.\{80\}alvo.\{80\}'`.
Nunca imprima `js/main.js` (300 KB), `js/ingles.js` (396 KB), `js/sapo.js` ou `js/catalogo.js` inteiros.

| Assunto da tarefa | Leia |
|---|---|
| Movimento, câmera, mapas, missões, menus, controles, textos, som | `docs/contexto/jogo.md` |
| Páginas de texto, build, cabeçalhos, anúncios, publicação | `docs/contexto/site.md` |
| Loja, Passe Completo, Stripe, Mercado Pago, VIP, cupom | `docs/contexto/pagamentos.md` |
| Progresso salvo no aparelho e na nuvem, código por e-mail | `docs/contexto/save.md` |
| Site e jogo em endereços separados (jogar.) | `docs/contexto/enderecos.md` |
| Limites de tentativas, armadilhas, avisos de erro, backup, site fora do ar | `docs/contexto/seguranca.md` |
| Jogar com amigo | `docs/contexto/co-op.md` |
| APK, instalador do Windows, jogo sem internet | `docs/contexto/apps.md` |
| Qual teste rodar, revisão automática, vigia diária | `docs/contexto/testes.md` |
| Modelos, texturas, animação, telas, fotos de referência | `docs/contexto/visual.md` |

## 2. Mapa das pastas

| Pasta | O que é |
|---|---|
| `js/` | O jogo. `main.js` liga tudo; um arquivo ou família por mapa, morador ou sistema |
| `src/` | Partes separadas do jogo: `passe`, `loja`, `nuvem`, `security`, `anuncios`, `config` |
| `api/` | Rotas do servidor. Arquivo ou pasta com `_` na frente é peça interna, não é rota. No máximo 12 funções (plano grátis da Vercel; hoje são 10): rota nova do jogo, só com POST, entra em `api/_rotas/`, `api/area-jogo.js` e `vercel.json`. Endereço novo vai para a lista de `tools/sapo/rotas.mjs` |
| `site/` | Páginas do site (`paginas.mjs`, `wiki.mjs`) |
| `apps/` | App Android, instalador do Windows e os testes deles |
| `public/`, `assets/`, `vendor/` | `ads.txt`, arquivos do jogo e three.js |
| `construir.mjs` | Gera `dist/` (site) e `dist-portal/` (itch.io e parecidos) |
| `tools/sapo/` | Testes (`testar-*`), revisão automática (`ci-*`), fotos (`foto-*`) e medições (`medir-*`) |
| `teste/` | `referencias/` (fotos aprovadas pelo autor) e `pontos.js` (atalhos do app de teste) |
| `.github/workflows/` | Revisão de cada PR, vigia diária, apps e pacote do itch.io |
| `.claude/` | Ajudantes (`agents/`), trava deles (`hooks/`), skill mestre e propostas |

## 3. Regras fixas do autor

- **Não mexer sem ele pedir:** AdSense, `ads.txt`, domínio, preços e `VIP_EMAILS`.
- **Nunca mesclar sem o ok dele.** Cada assunto num PR próprio, em branch própria.
- **Merge no main não publica o site:** quem publica é ele, à mão, na Vercel. Nunca faça deploy.
- **Só soluções grátis.** Nenhum serviço, plano ou dependência paga.
- **Linguagem simples**, em português, sem jargão. PR com Antes e Depois, causa de cada bug, testes rodados com o resultado e prints.
- **Prints em 360x800 e 412x915** (e do PC, quando a mudança aparece lá).
- **Fotos de `teste/referencias/` só mudam com a aprovação dele:** mande antes e depois primeiro.
- Nunca invente resultado, medida ou teste. Diga o que foi conferido e o que falta.
- Nunca desligar, pular ou afrouxar teste para passar.
- Trava parental sempre ativa. Preço e compra valem só pelo servidor.
- No máximo 92.000 triângulos na tela. Textura sempre com `NearestFilter`.
- Regressão completa só quando ele pedir. No dia a dia, só os testes do que mudou.
- Save antigo precisa continuar abrindo, e compra paga nunca se perde.

As regras completas de arte, animação, som, segurança e catálogo estão em `.claude/skills/croacxpress-master/SKILL.md` e valem sempre. Leia a skill inteira em tarefa de jogo ou visual. Nas outras, as seções 0, 1, 6 e 7.

## 4. Equipe: a sessão principal e os ajudantes

A sessão principal (Opus) planeja, divide, confere e é a única que fala com o autor, faz commit, push e abre PR.

| Quem | Modelo | Para quê |
|---|---|---|
| sessão principal | opus | Planejar; tudo que é visual; segurança; pagamentos; save; co-op; revisar os ajudantes; aprovar antes do PR |
| `programador` | sonnet | Bug com causa clara, testes novos, CSS e HTML, workflows |
| `mecanico` | haiku | Renomear, ajustar texto e tradução, rodar testes e resumir |
| `buscador` | haiku | Achar onde algo está. Só lê |

Como dividir:

1. Tarefa pequena (uma busca, uma linha): faça direto. Um ajudante começa do zero e custa mais do que ajuda.
2. Tarefa com partes independentes: uma parte por ajudante, ao mesmo tempo, sem dois mexendo no mesmo arquivo.
3. O pedido ao ajudante traz: a pasta de trabalho (worktree), o objetivo, os arquivos, o `docs/contexto` a ler, o teste a rodar e o que **não** tocar.
4. Ao receber, leia o diff inteiro e confira o teste. Ajudante dizer "pronto" não é prova.
5. Pagamento, segurança, save, co-op ou visual: a sessão principal faz. Se um ajudante encostou nisso, revise linha por linha antes do commit.

Ajudantes nunca fazem commit, push, merge nem PR. Uma trava (`.claude/hooks/ajudantes.mjs`, ligada em `.claude/settings.json`) recusa esses comandos. Ela evita descuido, não substitui a revisão.

Se a sessão não mostrar esses ajudantes (ela foi aberta em outro repositório), use a mesma divisão com o ajudante comum e o modelo certo, colando as regras do arquivo dele no pedido.

## 5. Antes de procurar um defeito

A vigia diária e a revisão de cada PR (GitHub Actions, sem IA) já listam o que está quebrado, com print, arquivo provável e prompt pronto:

- `git fetch origin revisao-imagens && git show origin/revisao-imagens:relatorios/PENDENTES.md` (o que falta corrigir no main)
- `git show origin/revisao-imagens:relatorios/ULTIMO.md` (a última vigia completa)
- Conferir uma correção: `node tools/sapo/ci-inspetor.mjs .` (com `SO=vale`, `SO=bosque` ou `SO=quintal`, só uma área) e `node tools/sapo/ci-fotos.mjs .`

## 6. Antes de abrir o PR

- [ ] O diff só tem o que a tarefa pedia
- [ ] Testes do assunto rodados, com o resultado anotado
- [ ] Frase nova do jogo também em inglês (`js/ingles.js`)
- [ ] Prints, se algo mudou na tela
- [ ] `docs/contexto` atualizado, se algo mudou de lugar ou de jeito
- [ ] Nenhum segredo nem dado de pessoa no diff
