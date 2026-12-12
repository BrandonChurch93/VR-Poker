#!/bin/bash
# B6792 (1): every tests/scene.sal.*.test.ts and tests/world.sal.*.test.ts (105 files, the same list and the same tests' tree as the third trial's),
# each file alone, one process, on the trial named by env BUILD (TAG = A or C) + keysend.ts of 7ed25e2f laid in the working tree alone and put back
# (as every run of mine on a trial). Unit files first, then the browser files (those in BROWSER_TESTS of vite.config.ts). No file starts under
# 1,640 MB; under 1,600 MB vitest is stopped and the run ends. The per-file stop is 2,400 s (the runner's own, no test's limit touched).
# A file ended from outside (exit 143 or 137 and no count line) is counted: at the second, no further file starts (B6726 (2)).
# After each file its row names are laid beside the third trial's print of the same file (b6681/t/l): any difference goes to turned.txt.
cd /home/user/workspace/vr; D=/dev/shm/b6792; O=$D/$TAG; S=/tmp/k/b6013/state; T3=/dev/shm/b6681/t/l
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$BUILD
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
back() { git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6792-t $TAG TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6792-t $TAG ANOTHER PROCESS RUNS, stopped"; exit 1; }
d=$(disk); [ "$d" -lt 1640 ] && { st "B6792-t $TAG NO START: root $d under 1,640"; exit 1; }
: > $O/rows.txt; : > $O/red.txt; : > $O/turned.txt; : > $O/outside.txt; echo $d > $O/low; rm -f $O/STOPPED
( while :; do x=$(disk); [ "$x" -lt "$(cat $O/low)" ] && echo $x > $O/low; [ "$x" -lt 1600 ] && { touch $O/STOPPED; pkill -f vitest; }; sleep 2; done ) & W=$!
git checkout -q --detach $C1; git show $H:$F > $F; st "B6792-t $TAG START on $(git rev-parse HEAD) + keysend.ts of ${H:0:8}, $(wc -l < $D/files.txt) files"
for f in $(grep -vxFf $D/browser.txt $D/files.txt) $(grep -xFf $D/browser.txt $D/files.txt); do
  b=$(disk); [ -e $O/STOPPED ] && { st "B6792-t $TAG STOP: root went under 1,600; ended before $f"; break; }
  [ "$b" -lt 1640 ] && { st "B6792-t $TAG STOP: root $b under 1,640 before $f"; break; }
  [ "$(wc -l < $O/outside.txt)" -ge 2 ] && { st "B6792-t $TAG STOP: a second file ended from outside; no further file starts; ended before $f"; break; }
  n=$(basename $f .test.ts); t0=$(date +%s); p=unit; grep -qx "$f" $D/browser.txt && p=browser
  timeout 2400 npx vitest run $f --reporter=verbose > $O/l/$n.log 2>&1; e=$?
  c=$(plain $O/l/$n.log | grep -E '^ +Tests ' | tr -s ' ' | head -1)
  plain $O/l/$n.log | grep -E "^ +(✓|×|↓) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $O/l/$n.names.txt
  r=$T3/$n.names.txt; [ "$n" = scene.sal.serve ] && r=$T3/scene.sal.serve.second.names.txt
  same=same; cmp -s $O/l/$n.names.txt $r || { same=DIFFERS; echo "$f" >> $O/turned.txt; }
  echo "$f | $p | exit $e | $c | $(( $(date +%s) - t0 )) s | disk $b to $(disk) | $(now) | row names beside the third trial's: $same" >> $O/rows.txt
  [ $e -ne 0 ] && echo "$f" >> $O/red.txt
  { [ $e -eq 143 ] || [ $e -eq 137 ]; } && [ -z "$c" ] && { echo "$f exit $e" >> $O/outside.txt; st "B6792-t $TAG ENDED FROM OUTSIDE: $f exit $e"; }
done
kill $W 2>/dev/null; back
st "B6792-t $TAG DONE: $(wc -l < $O/rows.txt) files read, $(wc -l < $O/red.txt) with an exit not 0, $(wc -l < $O/turned.txt) whose row names differ from the third trial's, $(wc -l < $O/outside.txt) ended from outside, low $(cat $O/low); tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
