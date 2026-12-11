#!/bin/bash
# B6314 (5), scratch: six plain film stills from the seat at the touch (age 28 of "take the keys") on nights 21, 26, 28: today's join
# (6a6963ec + keysend.ts of 7ed25e2f in the working tree alone) and trial (B) (5c91bd85 + the same). draw3.mjs: one Chromium page a
# draw, one draw at a time; the tree put back after EACH draw; no draw under 1,450 MB. RUNS: <form>.<seed> (form: today, trial).
cd /home/user/workspace/vr; D=/dev/shm/b6314; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a; C1=$(cat $D/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6314-d TREE NOT EMPTY, stopped"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6314-d ANOTHER PROCESS RUNS, stopped"; exit 1; }
for r in $RUNS; do f=${r%%.*}; s=${r##*.}; O=$D/d/$f.$s; C=$C0; [ "$f" = trial ] && C=$C1
  [ "$(disk)" -lt 1450 ] && { st "B6314-d $r NOT DRAWN: disk under 1,450"; break; }
  mkdir -p $O; b=$(disk); echo $b > $O/low; ( while :; do d=$(disk); [ "$d" -lt "$(cat $O/low)" ] && echo $d > $O/low; sleep 2; done ) & W=$!
  git checkout -q --detach $C; git show $H:$F > $F; t0=$(date +%s)
  SEED=$s AGE=28 timeout 900 node $D/draw3.mjs $O film > $O/draw.log 2>&1; e=$?; kill $W 2>/dev/null
  pkill -f 'node_modules/.bin/vite' 2>/dev/null
  git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
  st "B6314-d $r on ${C:0:8} film age 28 EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $O/low)"
done
st "B6314-d DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
