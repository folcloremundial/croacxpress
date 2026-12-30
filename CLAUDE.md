# CroacXpress — instruções locais obrigatórias

Antes de qualquer tarefa neste diretório, leia a constituição mestre em `.claude/skills/croacxpress-master/SKILL.md` (cópia da skill do repositório folcloremundial/README, com os caminhos deste repositório). Ela é obrigatória para todo agente que planeje, implemente, revise ou teste o jogo.

- Aplique integralmente as regras técnicas, artísticas, de gameplay, performance, segurança, catálogo e portais da skill mestre.
- Leia somente os arquivos diretamente ligados à tarefa e suas dependências imediatas.
- Execute apenas testes direcionados à alteração; regressão completa somente quando explicitamente solicitada.
- O teto absoluto é de 92.000 triângulos. Avalie o impacto antes/depois ao adicionar geometria, vegetação, partículas ou props.
- Preserve a trava parental, a validação de preços no servidor e o sigilo de `VIP_EMAILS`.
- Antes de concluir, revise o diff, informe testes e resultados e declare validações pendentes.

## Relatório da vigia automática (leia antes de procurar defeito)

A vigia diária e a revisão de cada PR (GitHub Actions, sem IA) andam pelo jogo e listam o que está quebrado, cada item com print, arquivo provável e um prompt pronto. Antes de investigar um defeito, leia a lista em vez de jogar ou varrer o código:

- `git fetch origin revisao-imagens && git show origin/revisao-imagens:relatorios/PENDENTES.md` (o que falta corrigir no main)
- `git show origin/revisao-imagens:relatorios/ULTIMO.md` (o relatório completo da última vigia)
- Para conferir uma correção: `node tools/sapo/ci-inspetor.mjs .` (com `SO=vale`, `SO=bosque` ou `SO=quintal` roda só uma área) e `node tools/sapo/ci-fotos.mjs .`.
