#!/usr/bin/env bash
# Guarda os prints e o relatório da rodada na branch revisao-imagens (só dados, fora do código do jogo), para:
#   · as imagens aparecerem no comentário do PR e no aviso da vigia diária
#   · o Code ler o relatório sem precisar rodar nada:  git fetch origin revisao-imagens && git show origin/revisao-imagens:relatorios/PENDENTES.md
# Uso (no GitHub Actions): TOKEN=... tools/sapo/ci-publicar.sh <rótulo: pr-N | diaria> resumo.md
# Pastas: run-<id>/ (prints, 30 últimas rodadas), relatorios/<data>-<rótulo>.md (60 últimos), relatorios/ULTIMO.md e
# relatorios/PENDENTES.md (só a vigia diária, que olha o main: é a lista do que falta corrigir, com os prompts prontos).
set -euo pipefail
ROTULO="$1"; RESUMO="$2"; D="run-${GITHUB_RUN_ID}"; W="$GITHUB_WORKSPACE"
DIA=$(TZ=America/Sao_Paulo date +%Y-%m-%d)
mkdir -p /tmp/dados && cd /tmp/dados && git init -q
git remote add origin "https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
if git fetch -q --depth=1 origin revisao-imagens; then git checkout -q -b revisao-imagens FETCH_HEAD; else git checkout -q --orphan revisao-imagens; fi
ls -d run-* 2>/dev/null | sort -t- -k2 -n | head -n -30 | xargs -r git rm -rq
mkdir -p "$D" relatorios
cp "$W"/revisao-fotos/diferencas/*.png "$D/" 2>/dev/null || true
cp "$W"/revisao-inspetor/*.png "$D/" 2>/dev/null || true
cp "$W/$RESUMO" "relatorios/${DIA}-${ROTULO}.md"
ls relatorios/20*.md 2>/dev/null | sort | head -n -60 | xargs -r git rm -q
if [ "$ROTULO" = diaria ]; then
  cp "$W/$RESUMO" relatorios/ULTIMO.md
  node "$W/tools/sapo/ci-pendentes.mjs" "$W/revisao-inspetor/achados.json" "https://raw.githubusercontent.com/${GITHUB_REPOSITORY}/revisao-imagens/$D" "$DIA" > relatorios/PENDENTES.md
fi
git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A && git commit -q -m "Revisão: prints e relatório (${ROTULO}, rodada ${GITHUB_RUN_NUMBER})" && git push -q origin revisao-imagens
