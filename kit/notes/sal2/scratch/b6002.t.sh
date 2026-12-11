#!/bin/bash
# B6002, a read by my default (told to the lead in the mail at (c)'s end): the two files that hold the 8 rows red only with my work, read once
# on the joined tip 0743e0b4 ALONE (without the lay, without 45814ad0), one at a time. Why: "red only with my work" rested on the read of the
# older tip 3d532969 (body-wholestep 27 of 27 green, bodymask 4 of 4 green, B5981 (2)); 0743e0b4 differs from it in src/scenes/table/cards.ts.
# Written 6:29 PM MT, Dec 10, and pushed BEFORE the run. No forecast: whether the two files are green whole on 0743e0b4 is UNKNOWN before it.
# Read: each file's count line beside the tip 3d532969's (prints/b5981/t.rows.txt) and beside 65ae1d7d's and 9c34e8e3's (c.rows.txt, r.rows.txt);
# each of the 8 rows' state on 0743e0b4. Nothing named, placed, mended or sent to the joiner; no bar moved.
# Disk printed before each file; under 1,400 MB nothing starts.
cd /home/user/workspace/vr; D=/tmp/k/b6002
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
[ -n "$(git status --short)" ] && { st "T: TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $TIP; st "T: on the tip alone, $(git rev-parse --short=8 HEAD)"
touch $D/t.rows.txt
for n in world.sal.bodymask scene.sal.body-wholestep; do
  [ "$(disk)" -lt 1400 ] && { st "T: STOP: disk under 1,400"; break; }
  b=$(disk); npx vitest run tests/$n.test.ts > $D/t/$n.log 2>&1; e=$?
  echo "tests/$n.test.ts exit $e |$(tests $D/t/$n.log) | disk before $b after $(disk) $(now)" >> $D/t.rows.txt
done
git checkout -q agent/sal2-wrist-trial; st "T DONE tree $(git rev-parse --short=8 HEAD)"
