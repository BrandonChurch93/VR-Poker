#!/bin/bash
# B6010 (lead, 6:44 PM MT, Dec 10) (2)(a): reads by runs, no build, no mend. Written 6:45 PM MT and pushed BEFORE any run.
# MEASURED before this text (git ls-remote): agent/whole-game-upper is 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5, not moved.
# THE TREES, each 0743e0b4 with files of the lay 65ae1d7d laid over it and nothing else (the lay's blobs, byte for byte), each on a scratch
# branch of my own, named to no one, laid nowhere:
#   k   f1974b82ad0e42d1d2e4ea68856ca6fe4feb98bc  src/scenes/sal/built/keys.ts alone            agent/sal2-b6010-k
#   m   b38927f2185c1e99a27f2a390929a43aa9cc54a2  src/scenes/sal/built/man.ts alone             agent/sal2-b6010-m
#   h   e5f121506460dee79c6d56162ba83a06517574c6  src/scenes/sal/built/handsteps.ts alone       agent/sal2-b6010-h
#   km  789142fb1f96aec78f08afcb1178ef75c5da48b7  keys.ts and man.ts                            agent/sal2-b6010-km
#   kh  6c3e779bb56867940c2d6e26417f0400e0a6ff4f  keys.ts and handsteps.ts                      agent/sal2-b6010-kh
#   mh  afad82498f9cd797a78b1451d43d3d52e96ff7d4  man.ts and handsteps.ts                       agent/sal2-b6010-mh
#   kmh 855fb9632647f6ee75233f0858b67d6814072daf  the three (ADDED BY MY DEFAULT: it tells Sal's three files from the lay's three table
#       files keysend.ts, index.ts, handsteps.ts and its two test files)
# READ BY THE EYE BEFORE THE RUN, not by a run (STATED): man.ts of the lay imports keysHandOver, keysMoveOf, keysPlanAt from ./keys, and
#   handsteps.ts of the lay imports KEYS_TICKS, keysHoldAt from ./keys and reads move.kind === "keys", a kind the table's handsteps.ts names
#   only in the lay. Whether m, h and mh stand without keys.ts, and whether kh and kmh pass tsc without the table's handsteps.ts, is what
#   the runs say. All seven are run all the same, in this order: k, m, h, km, kh, mh, kmh. No forecast of any row.
# ON EACH TREE, one at a time: npx tsc --noEmit (exit, the count of "error TS" lines, the first three); then
#   npx vitest run tests/world.sal.bodymask.test.ts; then npx vitest run tests/scene.sal.body-wholestep.test.ts.
# THE READ: each file's count line and each row's line beside 0743e0b4's (logs of 6:29 to 6:36 PM MT, prints/b6002/t.rows.txt: 4 of 4 and
#   27 of 27 green) and beside the lay 65ae1d7d's (1 red of 4; 8 red of 27). Said before the run: a row is TURNED RED BY a file when it is
#   green on 0743e0b4 and red on the smallest tree that holds that file and stands.
# Disk printed before each run; under 1,400 MB nothing starts. Nothing named, placed, mended or sent to the joiner; no bar moved; no test
# changed. No browser file is in this chain.
cd /home/user/workspace/vr; D=/tmp/k/b6010
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
touch $D/a.rows.txt
while read n c; do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  git checkout -q --detach $c; st "$n: on $(git rev-parse --short=8 HEAD)"
  b=$(disk); npx tsc --noEmit > $D/l/$n.tsc.log 2>&1; e=$?
  echo "$n tsc exit $e | $(grep -c 'error TS' $D/l/$n.tsc.log) error lines | disk before $b after $(disk) $(now)" >> $D/a.rows.txt
  for f in world.sal.bodymask scene.sal.body-wholestep; do
    [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break 2; }
    b=$(disk); npx vitest run tests/$f.test.ts > $D/l/$n.$f.log 2>&1; e=$?
    echo "$n tests/$f.test.ts exit $e |$(tests $D/l/$n.$f.log) | disk before $b after $(disk) $(now)" >> $D/a.rows.txt
  done
  st "$n DONE"
done < $D/trees.txt
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
