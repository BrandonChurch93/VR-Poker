#!/bin/bash
# B6647 (3): two rough pages (draw3.mjs, five whole steps from the seat) on the trial named by env HASHFILE + keysend.ts of 7ed25e2f, working tree alone, put back after.
# One Chromium page at a time. No start under 1,640 MB; a draw is stopped under 1,600 MB; a page stops at 900 s (B6647).
cd /home/user/workspace/vr; D=/dev/shm/b6568; OO=/dev/shm/b6647/o; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=$(cat ${HASHFILE:-/dev/shm/b6647/trial.hash})
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6647-d TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6647-d ANOTHER PROCESS RUNS, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6647-d START on $(git rev-parse HEAD)"
for r in ${RUNS:-rough.14.29472 film.14.29472 rough.27.29700 film.27.29700}; do IFS=. read t s f <<< "$r"; O=${OUT:-/dev/shm/b6647/o1}
  [ "$(disk)" -lt 1640 ] && { st "B6647-d $t $s NOT DRAWN: disk under 1640"; break; }
  b=$(disk); L=$O/low.$t.$s; echo $b > $L; t0=$(date +%s)
  ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; [ "$d" -lt 1600 ] && pkill -f draw3.mjs; sleep 2; done ) & W=$!
  SEED=$s FIRST=$f timeout 900 node $D/draw3.mjs $O $t > $O/draw.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6647-d $t night $s EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
st "B6647-d DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
