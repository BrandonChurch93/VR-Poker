#!/bin/bash
# B6681 (3): every tests/scene.sal.*.test.ts and tests/world.sal.*.test.ts of the third trial's tree, each file alone, one process, on the trial
# (env BUILD) + keysend.ts of 7ed25e2f laid in the working tree alone and put back (as every run of mine on a trial). Unit files first, then the
# browser files (those in BROWSER_TESTS of vite.config.ts). No file starts under 1,640 MB; under 1,600 MB vitest is stopped and the run ends.
# The per-file stop is 2,400 s as in B6075c (the runner's own, no test's limit touched). No source changed by this script.
cd /home/user/workspace/vr; D=/dev/shm/b6681; O=$D/t; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$BUILD
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
back() { git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6681-t TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6681-t ANOTHER PROCESS RUNS, stopped"; exit 1; }
d=$(disk); [ "$d" -lt 1640 ] && { st "B6681-t NO START: root $d under 1,640"; exit 1; }
: > $O/rows.txt; : > $O/red.txt; echo $d > $O/low; rm -f $O/STOPPED
( while :; do x=$(disk); [ "$x" -lt "$(cat $O/low)" ] && echo $x > $O/low; [ "$x" -lt 1600 ] && { touch $O/STOPPED; pkill -f vitest; }; sleep 2; done ) & W=$!
git checkout -q --detach $C1; git show $H:$F > $F; st "B6681-t START on $(git rev-parse HEAD) + keysend.ts of ${H:0:8}, $(wc -l < $D/files.txt) files"
for f in $(grep -vxFf $D/browser.txt $D/files.txt) $(grep -xFf $D/browser.txt $D/files.txt); do
  b=$(disk); [ -e $O/STOPPED ] && { st "B6681-t STOP: root went under 1,600; ended before $f"; break; }
  [ "$b" -lt 1640 ] && { st "B6681-t STOP: root $b under 1,640 before $f"; break; }
  n=$(basename $f .test.ts); t0=$(date +%s); p=unit; grep -qx "$f" $D/browser.txt && p=browser
  timeout 2400 npx vitest run $f --reporter=verbose > $O/l/$n.log 2>&1; e=$?
  echo "$f | $p | exit $e | $(plain $O/l/$n.log | grep -E '^ +Tests ' | tr -s ' ' | head -1) | $(( $(date +%s) - t0 )) s | disk $b to $(disk) | $(now)" >> $O/rows.txt
  plain $O/l/$n.log | grep -E "^ +(✓|×|↓) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $O/l/$n.names.txt
  [ $e -ne 0 ] && echo "$f" >> $O/red.txt
done
kill $W 2>/dev/null; back
st "B6681-t DONE: $(wc -l < $O/rows.txt) files read, $(wc -l < $O/red.txt) with an exit not 0, low $(cat $O/low); tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
