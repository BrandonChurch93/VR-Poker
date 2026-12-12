#!/bin/bash
# B6723 (2), B6726 (5): the stopped file tests/scene.sal.serve.test.ts again, alone, once, the same command, on the third trial (env BUILD)
# + keysend.ts of 7ed25e2f laid in the working tree alone and put back. No start under 1,640 MB; under 1,600 MB vitest is stopped.
cd /home/user/workspace/vr; D=/dev/shm/b6681; O=$D/t; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$BUILD; f=tests/scene.sal.serve.test.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
back() { git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6723-s TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6723-s ANOTHER PROCESS RUNS, stopped"; exit 1; }
b=$(disk); [ "$b" -lt 1640 ] && { st "B6723-s NO START: root $b under 1,640"; exit 1; }
echo $b > $O/low2
( while :; do x=$(disk); [ "$x" -lt "$(cat $O/low2)" ] && echo $x > $O/low2; [ "$x" -lt 1600 ] && { touch $O/STOPPED2; pkill -f vitest; }; sleep 2; done ) & W=$!
git checkout -q --detach $C1; git show $H:$F > $F; st "B6723-s START on $(git rev-parse HEAD) + keysend.ts of ${H:0:8}, $f alone, second run"
n=scene.sal.serve.second; t0=$(date +%s)
timeout 2400 npx vitest run $f --reporter=verbose > $O/l/$n.log 2>&1; e=$?
echo "$f | unit | exit $e | $(plain $O/l/$n.log | grep -E '^ +Tests ' | tr -s ' ' | head -1) | $(( $(date +%s) - t0 )) s | disk $b to $(disk) | $(now)" > $O/rows2.txt
plain $O/l/$n.log | grep -E "^ +(✓|×|↓) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $O/l/$n.names.txt
kill $W 2>/dev/null; back
st "B6723-s DONE: exit $e, low $(cat $O/low2); tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
