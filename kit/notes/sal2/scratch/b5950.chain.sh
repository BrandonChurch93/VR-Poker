#!/bin/bash
# B5950 (2), (4a): film once more on each commit, then the 17 browser readings again, each alone, the port printed from outside the file.
cd /home/user/workspace/vr; D=/tmp/k/b5950
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
BASE=45814ad022d5c2e2126e7e794cc35f14a1b822cb; BUILD=675acb13351239a0b3fe3e478397f75696d4b1e6
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/chain.state; }
floor() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; exit 1; }; }
up() { ps -eo args | grep -Ei "vite|chrom" | grep -v grep | grep -vc "chain.sh"; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
draw() { # draw <name>: one film still, the sheet's drawer
  floor; local b=$(disk); mkdir -p $D/d/$1
  echo "TREE $(git rev-parse HEAD) $(git status --short | wc -l) changed; disk $b MB; START $(now)" > $D/d/$1.log
  AGES=29 SEED=7 LOST=72515 timeout 1200 node /tmp/k/keys/v4/take.mjs $D/d/$1 film >> $D/d/$1.log 2>&1
  echo "$1 disk before $b EXIT $? disk $(disk) MB $(now)" >> $D/chain.state; sleep 5
}
read1() { # read1 <kind> <file>: one browser file alone, ports watched from outside
  floor; local k=$1 f=$2 n=$(basename $2 .test.ts) b=$(disk) u=$(up)
  ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -u > $D/r/$k.$n.ports.before
  ( while :; do ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://'; ps -eo args | grep -E "vite" | grep -v grep | grep -oE "\-\-port [0-9]+" | sed 's/--port /arg/'; sleep 0.5; done >> $D/r/$k.$n.ports.raw ) & local w=$!
  npx vitest run $f > $D/r/$k.$n.log 2>&1; local e=$?
  kill $w 2>/dev/null; wait $w 2>/dev/null
  local p=$(sort -u $D/r/$k.$n.ports.raw | grep -vxFf $D/r/$k.$n.ports.before | tr '\n' ' ')
  echo "$k $f exit $e |$(tests $D/r/$k.$n.log) | ports seen: ${p:-none} | vite or chromium up before $u after $(up) | disk before $b after $(disk) $(now)" >> $D/chain.rows.txt
  local left=$(ps -eo pid,args | grep -E "vite" | grep -v grep | grep -v chain.sh | awk '{print $1}'); [ -n "$left" ] && { echo "LEFT after $n: $left, killed" >> $D/chain.state; kill $left 2>/dev/null; }
  sleep 3
}
echo "START disk $(disk) $(now)" > $D/chain.state; : > $D/chain.rows.txt
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $BASE; st "on 45814ad0 for the film draw"; draw base_film_2
git checkout -q --detach $BUILD; st "on 675acb13 for the film draw"; draw build_film_2
st "FILM DONE"
for n in b2712-laugh-pupil-hidden blink-slit closed-lid-colour closed-lid-spread collar-fold-dark collar eye-glint eyewhite-film laugh-flap lid-rim lower-lip-step rough-lid-wedge-block under-eye-color whole-blink; do read1 build tests/scene.sal.$n.browser.test.ts; done
st "BUILD FILES DONE"
git checkout -q --detach $BASE; st "on 45814ad0 for the 3 files"
for n in b2701-iris-lower-arc lid-rim lower-lip-step; do read1 base tests/scene.sal.$n.browser.test.ts; done
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
