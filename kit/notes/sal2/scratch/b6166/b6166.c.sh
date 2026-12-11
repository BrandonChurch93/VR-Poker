#!/bin/bash
# B6166 (4), bar (c), A PART of it: tsc and five unit files on the grip trial e78d7369 + keysend.ts of 7ed25e2f (working tree alone, put back after). No source changed by this script.
cd /home/user/workspace/vr; D=/dev/shm/b6166; mkdir -p $D/c; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=e78d7369ac47d7aede049876718c546772dfd8b0; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
[ -z "$(git status --short)" ] || { st "B6166-c TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6166-c START on $(git rev-parse HEAD), the grip trial + keysend.ts"
b=$(disk); npx tsc --noEmit > $D/c/tsc.log 2>&1; st "B6166-c tsc EXIT $? disk before $b"
for n in plainchange handsteps body-wholestep idle-start idle-sipcut; do
  [ "$(disk)" -lt 1450 ] && { st "B6166-c STOP: disk under 1,450"; break; }
  b=$(disk); echo $b > $D/c/low.$n; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/c/low.$n)" ] && echo $d > $D/c/low.$n; sleep 2; done ) & W=$!
  t0=$(date +%s); npx vitest run tests/scene.sal.$n.test.ts --project unit --reporter=verbose > $D/c/$n.log 2>&1; e=$?; kill $W 2>/dev/null
  plain $D/c/$n.log | grep -E "^ +(✓|×|↓) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $D/c/$n.names.txt
  st "B6166-c $n EXIT $e |$(plain $D/c/$n.log | grep -E '^ +Tests ' | tr -s ' ' | head -1) | $(( $(date +%s) - t0 )) s | disk before $b low $(cat $D/c/low.$n)"
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6166-c DONE tree $(git rev-parse --short=8 HEAD)"
