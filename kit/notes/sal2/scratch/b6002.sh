#!/bin/bash
# B6002 (lead, 5:54 PM MT, Dec 10): by reading only. Nothing named, placed, mended or sent to the joiner; no bar moved. Written 5:55 PM MT
# and pushed BEFORE any run.
# MEASURED before this text (git ls-remote, git diff --stat): agent/whole-game-upper is 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; it differs
#   from 3d532969 in ONE file, src/scenes/table/cards.ts (+9 -2); 3d532969 is its ancestor.
# THE LAY ANEW ON 0743e0b4 (git merge-tree --write-tree, no conflict), scratch, branch agent/sal2-keys-place-on-0743-lay, named to no one:
#   65ae1d7d97f42647d200b986abe008945fcfcf78 (the lay, the keys' eight files) then 9c34e8e3ad54be702164a3ecf3b0b5ccb25c5658 (45814ad0 over it).
#   Its diff against 0743e0b4 is line for line 3d532969..8dc9c5cd (9 files, +1109 -3); against 8dc9c5cd it differs in cards.ts alone.
#
# (a) FILM ON 9c34e8e3, ONCE. THE FRAME, the one held for 45814ad0, not moved: film, night.first, seed 7, keys_lost at tick 72,515, age 29
#   (tick 72,545), the still "eyes", 1280 x 960 (AGES=29 SEED=7 LOST=72515 node take.mjs <dir> film). 45814ad0's sha256
#   e8efdc28882dc98b6a7c2d214eac08d9d3186a3d7fe98ea08032d671af2afe4f. Read: sha256 beside it; where it differs the px that differ, the
#   largest difference in levels, their box (scratch/b5981.pxdiff.py.txt). If the night no longer shows keys_lost at 72,515 the drawer stops
#   and that is said as it stands. BEFORE THE DRAW: whether it pairs is UNKNOWN (cards.ts moves Sal's fan's way down; whether his fan is on its
#   way at that tick I have not read). No forecast.
#   THE BARS, none moved, their printed lines beside 45814ad0's (the probe scratch/b5866.zz.keysaway.test.ts.txt, KM_MODE=abs KABSN=0
#   KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film; 45814ad0's 48 lines in prints/b5981/away.lay.KA.txt, the same as prints/b5876/print.away.txt):
#   (B1) landing (-35.9, -465.7) on six; (B2) (f)/(g) 0 and 0 (45814ad0 film: 0/1, 0/0, 0/0, 0/0, 0/11, 0/0); (M6) hold's step at or under
#   60 mm (21.6, 31.2, 56.3, 27.1, 25.9, 53.8); the hold's miss (33.5, 35.9, 40.4, 33.5, 33.4, 40.4); (h) elbow's step, bar 60 mm (106.4, 98.1,
#   413.9, 175.5, 125.4, 446.4); (i) elbow under the felt, bar 0 ticks (1, 0, 0, 2, 0, 0); forearm under his money 0; wrist over its limits 0.
# (b) ON 9c34e8e3, one file at a time, each row's line beside the lay anew 8dc9c5cd's (logs of 1:07 to 2:46 PM, prints/b5950/l.own.txt):
#   the 9 red files of B5906: scene.sal.keys-part, scene.sal.body-wholestep, world.sal.bodymask (these two hold the 8 rows red only with my
#   work), scene.sal.idle-sipcut, scene.sal.lip-rim, scene.sal.rough-lid-dots-and-crease, scene.sal.b2701-iris-lower-arc.browser,
#   scene.sal.lid-rim.browser, scene.sal.lower-lip-step.browser. ADDED BY MY DEFAULT, one file: tests/table.keysend.test.ts ((K2), a row
#   whose file is mine to carry; cards.ts is a table file).
#   Said before the run: a file is THE SAME when every row has the same state and every assertion line and printed number line is the same.
# (c) THE 8 ROWS RED ONLY WITH MY WORK (7 of body-wholestep, the film Lab record row of world.sal.bodymask): which commit of mine turns each
#   red. A read for it: the two files on the lay alone, 65ae1d7d (the keys' eight files, without 45814ad0's place), one at a time: a row red
#   there is turned red by the lay (8c675a58, the keys' files); a row green there and red on 9c34e8e3 is turned red by 45814ad0.
# Disk printed before each run; under 1,400 MB nothing starts. One Chromium at a time. A browser file's port watched from outside.
cd /home/user/workspace/vr; D=/tmp/k/b6002
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
LAY=65ae1d7d97f42647d200b986abe008945fcfcf78; BUILD=9c34e8e3ad54be702164a3ecf3b0b5ccb25c5658
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
floor() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; rm -f tests/zz.keysaway.test.ts; git checkout -q agent/sal2-wrist-trial; exit 1; }; }
up() { ps -eo args | grep -Ei "vite|chrom" | grep -v grep | grep -vc "b6002.sh"; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
read1() { # read1 <out> <dir> <file>
  floor; local out=$1 d=$2 f=$3 n=$(basename $3 .test.ts) b=$(disk) u=$(up) p=""
  grep -q "^$f exit" $D/$out 2>/dev/null && return
  if [[ $f == *.browser.test.ts ]]; then
    ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -u > $D/$d/$n.ports.before
    ( while :; do ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://'; sleep 0.5; done >> $D/$d/$n.ports.raw ) & local w=$!
    npx vitest run $f > $D/$d/$n.log 2>&1; local e=$?
    kill $w 2>/dev/null; wait $w 2>/dev/null
    p=" ports seen: $(sort -u $D/$d/$n.ports.raw | grep -vxFf $D/$d/$n.ports.before | tr '\n' ' ')| up before $u after $(up) |"
    local left=$(ps -eo pid,args | grep -E "vite" | grep -v grep | grep -v b6002.sh | awk '{print $1}'); [ -n "$left" ] && { echo "LEFT after $n: $left, killed" >> $D/state; kill $left 2>/dev/null; sleep 3; }
  else npx vitest run $f > $D/$d/$n.log 2>&1; local e=$?; fi
  echo "$f exit $e |$(tests $D/$d/$n.log) |$p disk before $b after $(disk) $(now)" >> $D/$out
}
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $BUILD; st "on the lay anew on 0743e0b4, $(git rev-parse --short=8 HEAD)"
if ! grep -q "^FILM DONE" $D/state; then
  floor; b=$(disk); echo "TREE $(git rev-parse HEAD) $(git status --short | wc -l) changed; disk $b MB; START $(now)" > $D/d/lay_film_1.log
  AGES=29 SEED=7 LOST=72515 timeout 1200 node /tmp/k/keys/v4/take.mjs $D/d/lay_film_1 film >> $D/d/lay_film_1.log 2>&1
  st "lay_film_1 disk before $b EXIT $?"; sleep 5
  floor; st "probe before"
  cp /tmp/k/b5825/zz.keysaway.test.ts tests/zz.keysaway.test.ts
  KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film npx vitest run tests/zz.keysaway.test.ts --project unit > $D/away.log 2>&1; e=$?
  rm -f tests/zz.keysaway.test.ts; st "probe after EXIT $e"
  st "FILM DONE"
fi
touch $D/r.rows.txt $D/c.rows.txt
for n in scene.sal.keys-part scene.sal.body-wholestep world.sal.bodymask scene.sal.idle-sipcut scene.sal.lip-rim scene.sal.rough-lid-dots-and-crease table.keysend scene.sal.b2701-iris-lower-arc.browser scene.sal.lid-rim.browser scene.sal.lower-lip-step.browser; do read1 r.rows.txt r tests/$n.test.ts; done
st "B DONE: $(wc -l < $D/r.rows.txt) read, $(grep -vc ' exit 0 ' $D/r.rows.txt) red files"
git checkout -q --detach $LAY; st "on the lay alone on 0743e0b4, $(git rev-parse --short=8 HEAD)"
for n in world.sal.bodymask scene.sal.body-wholestep; do read1 c.rows.txt c tests/$n.test.ts; done
st "C DONE: $(wc -l < $D/c.rows.txt) read, $(grep -vc ' exit 0 ' $D/c.rows.txt) red files"
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
