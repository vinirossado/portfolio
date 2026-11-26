#!/usr/bin/env bash
# Pergunta ao site publicado quando ele foi construido, e reclama se for velho.
#
# Por que isto nao e um passo de CI: o modo de falha que ele cobre e o GitHub
# ter desativado o workflow agendado por inatividade (60 dias, repo publico).
# Quando isso acontece nao ha run, nao ha log e nao ha marca vermelha — o
# painel fica igual ao de um repo saudavel. Um verificador que mora dentro do
# job nao pode detectar o job nao ter rodado. Entao este roda fora: launchd,
# cron, outro repositorio, um atalho no telefone, voce no terminal.
#
#   ./scripts/conferir-liveness.sh                 # limiar padrao: 36h
#   ./scripts/conferir-liveness.sh 72              # limiar em horas
#   SITE=https://outro.dev ./scripts/conferir-liveness.sh
#
# Exit 0 = fresco · 1 = velho · 2 = nao deu para medir (que NAO e fresco).
set -uo pipefail

SITE="${SITE:-https://vinirossado.dev}"
# 36h e nao 24h porque o cron do GitHub atrasa: os 8 runs agendados antes
# desta mudanca dispararam entre 5h30 e 8h depois do horario declarado. Um
# limiar de 24h alarmaria por atraso normal, e um alarme que grita sem motivo
# e desligado — e ai o alarme de verdade tambem.
LIMITE_H="${1:-36}"
URL="$SITE/build-info.json"

corpo=$(curl -fsS --max-time 20 "$URL" 2>/dev/null)
if [ -z "$corpo" ]; then
  echo "BLOCKED: $URL nao respondeu ou veio vazio — nao da para medir a idade."
  echo "  (se o site acabou de ganhar o selo, o primeiro deploy ainda nao subiu)"
  exit 2
fi

construido=$(printf '%s' "$corpo" | sed -n 's/.*"builtAt"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
commit=$(printf '%s' "$corpo"    | sed -n 's/.*"commit"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
gatilho=$(printf '%s' "$corpo"   | sed -n 's/.*"trigger"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')

if [ -z "$construido" ]; then
  echo "BLOCKED: $URL respondeu mas sem campo builtAt. Corpo:"
  printf '%s\n' "$corpo" | head -5
  exit 2
fi

# `date -d` (GNU) e `date -j -f` (BSD/macOS) — o script roda nos dois.
if epoch=$(date -u -d "$construido" +%s 2>/dev/null); then :
elif epoch=$(date -u -j -f '%Y-%m-%dT%H:%M:%S' "${construido%.*}" +%s 2>/dev/null); then :
else
  echo "BLOCKED: nao consegui interpretar builtAt=$construido"
  exit 2
fi

idade_h=$(( ( $(date -u +%s) - epoch ) / 3600 ))

printf 'site        %s\n' "$SITE"
printf 'construido  %s  (ha %sh)\n' "$construido" "$idade_h"
printf 'commit      %s\n' "${commit:0:7}"
printf 'gatilho     %s\n' "$gatilho"
printf 'limiar      %sh\n' "$LIMITE_H"

# Divisao inteira: o limiar de 36 dispara a partir de 37h (36h59 trunca para
# 36 e passa). Medido nos dois lados da fronteira.
if [ "$idade_h" -gt "$LIMITE_H" ]; then
  echo "FAIL: o site tem $idade_h h, acima do limiar de $LIMITE_H h."
  echo "  Causa provavel: o workflow agendado foi desativado por inatividade."
  echo "  Conferir:  gh run list --repo vinirossado/portfolio --event schedule --limit 3"
  echo "  Religar:   um commit qualquer no repo reinicia a contagem de 60 dias."
  exit 1
fi

echo "PASS: dentro do limiar."
