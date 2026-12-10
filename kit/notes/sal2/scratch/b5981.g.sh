#!/bin/bash
# B5981 (3): the 96 own files that read green on the lay anew 8dc9c5cd (prints/b5950/l.own.txt), read on 45814ad0 itself, one at a time,
# disk before each, a browser file's port watched from outside. By reading only; nothing built, named or laid. Written 4:28 PM MT, Dec 10.
# Said before the run: a file is THE SAME when its exit and count line are those of the lay anew; a file red here is mailed high at once.
cd /home/user/workspace/vr; D=/tmp/k/b5981
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
BASE=45814ad022d5c2e2126e7e794cc35f14a1b822cb
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/g.state; }
floor() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; git checkout -q agent/sal2-wrist-trial; exit 1; }; }
up() { ps -eo args | grep -Ei "vite|chrom" | grep -v grep | grep -vc "b5981.g.sh"; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
read1() {
  floor; local f=$1 n=$(basename $1 .test.ts) b=$(disk) u=$(up) p=""
  grep -q "^$f exit" $D/g.rows.txt 2>/dev/null && return
  if [[ $f == *.browser.test.ts ]]; then
    ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -u > $D/g/$n.ports.before
    ( while :; do ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://'; sleep 0.5; done >> $D/g/$n.ports.raw ) & local w=$!
    npx vitest run $f > $D/g/$n.log 2>&1; local e=$?
    kill $w 2>/dev/null; wait $w 2>/dev/null
    p=" ports seen: $(sort -u $D/g/$n.ports.raw | grep -vxFf $D/g/$n.ports.before | tr '\n' ' ')| up before $u after $(up) |"
    local left=$(ps -eo pid,args | grep -E "vite" | grep -v grep | grep -v b5981.g.sh | awk '{print $1}'); [ -n "$left" ] && { echo "LEFT after $n: $left, killed" >> $D/g.state; kill $left 2>/dev/null; sleep 3; }
  else npx vitest run $f > $D/g/$n.log 2>&1; local e=$?; fi
  echo "$f exit $e |$(tests $D/g/$n.log) |$p disk before $b after $(disk) $(now)" >> $D/g.rows.txt
}
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/g.state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $BASE; st "on 45814ad0 $(git rev-parse --short=8 HEAD)"; touch $D/g.rows.txt
for f in $(cat $D/g.list.txt); do read1 $f; done
st "GREEN DONE: $(wc -l < $D/g.rows.txt) read, $(grep -vc ' exit 0 ' $D/g.rows.txt) red files"
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
