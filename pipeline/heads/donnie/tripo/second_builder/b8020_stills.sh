#!/usr/bin/env bash
# B8020 4 (ii): stills of the PLACED head on a tree (no head answered: the tree's own files), one launch at a time.
# Runs: S=from the seat, C=close from his front (place 0.055,1.27,-0.147, aim 0.79,1.27,0, fov 35); F film, R rough; L at the laugh's hold (tick 3671, F1.34).
# usage: RUNS="SR SRL CR CRL SF SFL CF CFL" [SCRATCH=<dir of donnie-head.<tier>.scratch.glb>] bash b8020_stills.sh <tree> <out dir>
set -u
cd "$(dirname "$0")" || exit 9
TREE="${1:?tree}"; OUT="${2:?out}"; mkdir -p "$OUT"; . ./b7809_env.sh; export RUN_X_RULING=B8020
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
for R in ${RUNS:?the runs}; do
  export RUN_${R}_RE="$P" RUN_${R}_TO="$TOK" RUN_${R}_WHAT="B8020 (ii): the page as it stands, the head the tree's own (placed)"
  case $R in S*) PLACE=0,1.2,0.9; AIM=0.79,1.25,0; FOV=70;; C*) PLACE=0.055,1.27,-0.147; AIM=0.79,1.27,0; FOV=35;; esac
  case $R in ?F*) TIER=film; CAP=245;; ?R*) TIER=rough; CAP=90;; esac
  case $R in *L) AT=3671;; *) AT=;; esac
  ROOT=$(df -m / | tail -1 | awk '{print $4}'); M=$(mem)
  if [ "$M" -lt 2600 ] || [ "$ROOT" -lt 1000 ]; then echo "$R: NOT LAUNCHED: memory $M MB, root $ROOT MB"; continue; fi
  S0=$(date +%s)
  SCRATCH_HEAD="${SCRATCH:+$SCRATCH/donnie-head.$TIER.scratch.glb}" AT_TICK=$AT AT_LINE=F1.34 AT_ACTION=laugh timeout $CAP node b8020_still.tool.mjs "$TREE" "$OUT/$R" $TIER $(( CAP - 5 )) night.later 3 100 600 60 $PLACE $AIM $FOV "" "$R" > "$OUT/start.$R.log" 2>&1
  echo "$R: exit $?; $(( $(date +%s) - S0 )) s; $(ls "$OUT/$R.$R."*.png 2>/dev/null || echo NO STILL)"
done
