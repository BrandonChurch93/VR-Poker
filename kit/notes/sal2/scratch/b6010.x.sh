#!/bin/bash
# B6010 (2)(a), TWO TREES MORE BY MY DEFAULT. Written 7:02 PM MT, Dec 10, and pushed BEFORE their runs.
# WHY, MEASURED 7:01 PM MT (scratch/b6010.sh, tree km 789142fb): 0743e0b4 with keys.ts AND man.ts of the lay reads body-wholestep 27 of 27
#   green, line for line as 0743e0b4 alone (52 lines); the film Lab record row alone is red on it. So Sal's keys.ts and man.ts do not turn
#   the 7 rows red without more of the lay. The lay 65ae1d7d holds EIGHT files, not three: Sal's keys.ts, man.ts, handsteps.ts; the table's
#   keysend.ts, index.ts, handsteps.ts; two test files.
# READ BY THE EYE, not by a run (STATED): keys.ts `keysMoveOf` gives a move only for keys whose owner is Sal, lying on the table in no hand;
#   on 0743e0b4 the table's index.ts has no case for "keys_lost"; the lay's index.ts calls keysend.ts `keysLost`, which makes them his.
# THE TREES, each 0743e0b4 with the lay's blobs laid over it and nothing else, scratch, named to no one, laid nowhere; no table file is
#   changed by me: the two are the lay's own, as on 8c675a58:
#   kmt e59ec8426ef4aa0701a2ed7389b73a7d814ffbee  keys.ts, man.ts, the table's keysend.ts and index.ts    agent/sal2-b6010-kmt
#   t   3561d7387d613bb9dc84937a04bd69bdf0ba154c  the table's keysend.ts and index.ts alone                agent/sal2-b6010-t
# The same reads as scratch/b6010.sh on each: tsc, world.sal.bodymask, scene.sal.body-wholestep, one at a time, beside 0743e0b4's and the
#   lay's. No forecast of any row. It starts when the first chain has written ALL DONE. Disk printed before each run; under 1,400 MB
#   nothing starts. Nothing named, placed, mended or sent to the joiner; no bar moved; no test changed.
cd /home/user/workspace/vr; D=/tmp/k/b6010
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
until grep -q "^ALL DONE\|STOP" $D/state; do sleep 5; done
grep -q "STOP" $D/state && exit 1
echo "X START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/state
[ -n "$(git status --short)" ] && { st "X: TREE NOT EMPTY, stopped"; exit 1; }
while read n c; do
  [ "$(disk)" -lt 1400 ] && { st "X STOP: disk under 1,400"; break; }
  git checkout -q --detach $c; st "$n: on $(git rev-parse --short=8 HEAD)"
  b=$(disk); npx tsc --noEmit > $D/l/$n.tsc.log 2>&1; e=$?
  echo "$n tsc exit $e | $(grep -c 'error TS' $D/l/$n.tsc.log) error lines | disk before $b after $(disk) $(now)" >> $D/a.rows.txt
  for f in world.sal.bodymask scene.sal.body-wholestep; do
    [ "$(disk)" -lt 1400 ] && { st "X STOP: disk under 1,400"; break 2; }
    b=$(disk); npx vitest run tests/$f.test.ts > $D/l/$n.$f.log 2>&1; e=$?
    echo "$n tests/$f.test.ts exit $e |$(tests $D/l/$n.$f.log) | disk before $b after $(disk) $(now)" >> $D/a.rows.txt
  done
  st "$n DONE"
done < $D/trees.x.txt
git checkout -q agent/sal2-wrist-trial; st "X ALL DONE tree $(git rev-parse --short=8 HEAD)"
