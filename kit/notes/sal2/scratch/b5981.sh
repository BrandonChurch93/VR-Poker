#!/bin/bash
# B5981 (lead, 3:53 PM MT, Dec 10): by reading only. Nothing built, named or laid. Written 3:56 PM MT and pushed BEFORE the draw.
#
# (1) FILM ON THE LAY ANEW 8dc9c5cd3faf04790f1fc0d399006b0c0e5e9a81 (45814ad0 over the joined tip 3d532969), ONCE.
# THE FRAME, the one I hold for 45814ad0 (not moved): film, night.first, seed 7, the made-up player, keys_lost shown at tick 72,515,
#   age 29 of the keys' part (tick 72,545), the still "eyes", 1280 x 960, drawer /tmp/k/keys/v4/take.mjs (AGES=29 SEED=7 LOST=72515).
#   45814ad0's file, drawn twice (11:36 AM, 12:13 PM), both sha256 e8efdc28882dc98b6a7c2d214eac08d9d3186a3d7fe98ea08032d671af2afe4f.
#   Read: sha256 beside it; where it differs, the px that differ counted, the largest difference in levels, and their box.
#   BEFORE THE DRAW: whether it pairs is UNKNOWN (the tip moved Vince's film head and three measured files since bfa3d3fa; whether
#   any of that is in this frame I have not read). No forecast.
# THE BARS ON FILM, the ones 45814ad0 was read against, none moved, each with 45814ad0's film number (prints/b5876/print.away.txt,
#   the probe scratch/b5866.zz.keysaway.test.ts.txt, KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film), nights 7 / 3 / 11 / 13 / 12 / 14:
#   (B1) the keys' landing is the named place (-35.9, -465.7) on six nights.                       45814ad0: on six.
#   (B2) (f) bone-ticks 0 and (g) point-ticks 0, ages 0 to 84.          45814ad0 film: 0/1, 0/0, 0/0, 0/0, 0/11, 0/0 (NOT MET on 7 and 12).
#   (M6) the hold's largest step at or under 60 mm.                     45814ad0 film: 21.6, 31.2, 56.3, 27.1, 25.9, 53.8.
#   the hold's miss from the place asked (no bar; a number carried).    45814ad0 film: 33.5, 35.9, 40.4, 33.5, 33.4, 40.4.
#   (h) the elbow's largest step, bar 60 mm.                            45814ad0 film: 106.4, 98.1, 413.9, 175.5, 125.4, 446.4 (NOT MET).
#   (i) ticks with the elbow under the felt, bar 0.                     45814ad0 film: 1, 0, 0, 2, 0, 0 (NOT MET on 7 and 13).
#   forearm under his money 0 ticks; wrist over its limits 0 ticks.     45814ad0 film: 0 and 0 on six.
#   The file tests/scene.sal.keys-part.test.ts, its 8 film rows ((c) bar 0 ticks over 30 mm; (f)/(g) 0 and 0; (h) 60 mm; (i) 0 ticks; nights 3, 7):
#   read on this very commit at 1:07 to 1:11 PM (prints/b5950/l.own.txt, lcmp.print.txt): cited, not read twice.
# (2) THE REDS BY OWNER, on the joined tip 3d532969e4cbbdee711ac2e2ff9962a75e84be64 alone (no commit of mine on it), one file at a time.
#   I hold no reading of my own on that hash (the joiner's print of it is STATED), so each is read once:
#   own: body-wholestep, idle-sipcut, lip-rim, rough-lid-dots-and-crease, world.sal.bodymask, b2701-iris-lower-arc.browser,
#   lid-rim.browser, lower-lip-step.browser; table: fansteps, loosesteps.
#   NOT ON THE TIP AT ALL (git cat-file -e): tests/scene.sal.keys-part.test.ts and tests/table.keysend.test.ts; not read there.
#   For each red row: red on the tip without me / red only with 45814ad0 / its file is not on the tip.
# Disk printed before each run; under 1,400 MB nothing starts. One Chromium at a time. A browser file's port watched from outside.
cd /home/user/workspace/vr; D=/tmp/k/b5981
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
LAY=8dc9c5cd3faf04790f1fc0d399006b0c0e5e9a81; TIP=3d532969e4cbbdee711ac2e2ff9962a75e84be64
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
floor() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; rm -f tests/zz.keysaway.test.ts; git checkout -q agent/sal2-wrist-trial; exit 1; }; }
up() { ps -eo args | grep -Ei "vite|chrom" | grep -v grep | grep -vc "b5981.sh"; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
read1() { # read1 <file>: one file alone on the tip
  floor; local f=$1 n=$(basename $1 .test.ts) b=$(disk) u=$(up) p=""
  if [[ $f == *.browser.test.ts ]]; then
    ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -u > $D/t/$n.ports.before
    ( while :; do ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://'; sleep 0.5; done >> $D/t/$n.ports.raw ) & local w=$!
    npx vitest run $f > $D/t/$n.log 2>&1; local e=$?
    kill $w 2>/dev/null; wait $w 2>/dev/null
    p=" ports seen: $(sort -u $D/t/$n.ports.raw | grep -vxFf $D/t/$n.ports.before | tr '\n' ' ')| up before $u after $(up) |"
    local left=$(ps -eo pid,args | grep -E "vite" | grep -v grep | grep -v b5981.sh | awk '{print $1}'); [ -n "$left" ] && { echo "LEFT after $n: $left, killed" >> $D/state; kill $left 2>/dev/null; sleep 3; }
  else npx vitest run $f > $D/t/$n.log 2>&1; local e=$?; fi
  echo "$f exit $e |$(tests $D/t/$n.log) |$p disk before $b after $(disk) $(now)" >> $D/t.rows.txt
}
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
if ! grep -q "^FILM DONE" $D/state; then
  git checkout -q --detach $LAY; st "on the lay anew $(git rev-parse --short=8 HEAD)"; floor
  b=$(disk); echo "TREE $(git rev-parse HEAD) $(git status --short | wc -l) changed; disk $b MB; START $(now)" > $D/d/lay_film_1.log
  AGES=29 SEED=7 LOST=72515 timeout 1200 node /tmp/k/keys/v4/take.mjs $D/d/lay_film_1 film >> $D/d/lay_film_1.log 2>&1
  st "lay_film_1 disk before $b EXIT $?"; sleep 5
  floor; st "probe before"
  cp /tmp/k/b5825/zz.keysaway.test.ts tests/zz.keysaway.test.ts
  KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film npx vitest run tests/zz.keysaway.test.ts --project unit > $D/away.lay.log 2>&1; e=$?
  rm -f tests/zz.keysaway.test.ts; st "probe after EXIT $e"
  st "FILM DONE"
fi
git checkout -q --detach $TIP; st "on the joined tip $(git rev-parse --short=8 HEAD)"
touch $D/t.rows.txt
for n in scene.sal.idle-sipcut scene.sal.lip-rim scene.sal.rough-lid-dots-and-crease world.sal.bodymask table.fansteps table.loosesteps scene.sal.body-wholestep scene.sal.b2701-iris-lower-arc.browser scene.sal.lid-rim.browser scene.sal.lower-lip-step.browser; do
  grep -q "^tests/$n.test.ts exit" $D/t.rows.txt || read1 tests/$n.test.ts
done
st "TIP DONE: $(wc -l < $D/t.rows.txt) read, $(grep -vc ' exit 0 ' $D/t.rows.txt) red files"
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
