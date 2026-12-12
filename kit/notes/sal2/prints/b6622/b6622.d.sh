#!/bin/bash
# B6622 (4): three rough draws at one tick (draw5.mjs) on d13ae142 + keysend.ts of 7ed25e2f, working tree alone, put back after. Killed under 1,000 MB.
# One Chromium page at a time: rough 14, film 14, rough 27, film 27. No start under 1,500 MB; a draw is killed under 700 MB (B6568 (3a)).
cd /home/user/workspace/vr; D=/dev/shm/b6622; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=$(cat /dev/shm/b6429/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6622-d TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6622-d ANOTHER PROCESS RUNS, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6622-d START on $(git rev-parse HEAD)"
for r in ${RUNS:-rough.14.29472 film.14.29472 rough.27.29700 film.27.29700}; do IFS=. read t s f <<< "$r"; O=$D/o
  [ "$(disk)" -lt 1500 ] && { st "B6622-d $t $s NOT DRAWN: disk under 1500"; break; }
  b=$(disk); L=$O/low.$t.$s; echo $b > $L; t0=$(date +%s)
  ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; [ "$d" -lt 1000 ] && pkill -f draw5.mjs; sleep 2; done ) & W=$!
  SEED=$s FIRST=$f timeout 300 node $D/draw5.mjs $O $t > $O/draw.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6622-d $t night $s EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
st "B6622-d DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
