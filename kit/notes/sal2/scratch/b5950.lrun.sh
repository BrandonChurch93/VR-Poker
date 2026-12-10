#!/bin/bash
# B5950 (4c): the lay anew (45814ad0 over the joined tip 3d532969) read on scratch: tsc, my own rows, the table's group, one file at a time,
# disk before each; a browser file's port watched from outside. Named to no one.
cd /home/user/workspace/vr; D=/tmp/k/b5950; L=$(cat $D/lay.c2)
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/lay.state; }
floor() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; git checkout -q agent/sal2-wrist-trial; exit 1; }; }
up() { ps -eo args | grep -Ei "vite|chrom" | grep -v grep | grep -vc "lrun.sh"; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
read1() { # read1 <out> <file>
  floor; local out=$1 f=$2 n=$(basename $2 .test.ts) b=$(disk) u=$(up) p=""
  grep -q "^$f exit" $D/$out 2>/dev/null && return
  if [[ $f == *.browser.test.ts ]]; then
    ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -u > $D/l/$n.ports.before
    ( while :; do ss -ltnH 2>/dev/null | awk '{print $4}' | sed 's/.*://'; ps -eo args | grep -E "vite" | grep -v grep | grep -oE "\-\-port [0-9]+" | sed 's/--port /arg/'; sleep 0.5; done >> $D/l/$n.ports.raw ) & local w=$!
    npx vitest run $f > $D/l/$n.log 2>&1; local e=$?
    kill $w 2>/dev/null; wait $w 2>/dev/null
    p=" ports seen: $(sort -u $D/l/$n.ports.raw | grep -vxFf $D/l/$n.ports.before | tr '\n' ' ')| up before $u after $(up) |"
    local left=$(ps -eo pid,args | grep -E "vite" | grep -v grep | grep -v lrun.sh | awk '{print $1}'); [ -n "$left" ] && { echo "LEFT after $n: $left, killed" >> $D/lay.state; kill $left 2>/dev/null; }
  else npx vitest run $f > $D/l/$n.log 2>&1; local e=$?; fi
  echo "$f exit $e |$(tests $D/l/$n.log) |$p disk before $b after $(disk) $(now)" >> $D/$out
}
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/lay.state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $L; st "on the lay anew $(git rev-parse --short=8 HEAD)"
if ! grep -q "^TSC exit" $D/lay.state; then st "tsc before"; npx tsc --noEmit > $D/l/tsc.log 2>&1; st "TSC exit $? ($(wc -l < $D/l/tsc.log) lines)"; fi
touch $D/l.own.txt $D/l.table.txt
OWNU=$(ls tests/scene.sal.*.test.ts tests/world.sal.*.test.ts | grep -v "\.browser\.test\.ts$" | grep -v "tests/scene.sal.keys-part.test.ts")
OWNB=$(ls tests/scene.sal.*.browser.test.ts tests/world.sal.*.browser.test.ts 2>/dev/null)
st "own files before: 1 + $(echo $OWNU | wc -w) unit and $(echo $OWNB | wc -w) browser"
for f in tests/scene.sal.keys-part.test.ts $OWNU $OWNB; do read1 l.own.txt $f; done
st "OWN DONE: $(wc -l < $D/l.own.txt) read, $(grep -vc ' exit 0 ' $D/l.own.txt) red files"
TF="tests/table.keysend.test.ts tests/table.layout.test.ts tests/table.namedplace.test.ts tests/table.freeplace.test.ts tests/table.refusedkeys.test.ts tests/table.handsteps.test.ts"
TR=$(ls tests/table.*.test.ts | grep -v browser | grep -v -F -f <(echo $TF | tr ' ' '\n')); TB=$(ls tests/table.*.browser.test.ts)
st "table files before: $(echo $TF $TR $TB | wc -w)"
for f in $TF $TR $TB; do [ -f $f ] && read1 l.table.txt $f; done
st "TABLE DONE: $(wc -l < $D/l.table.txt) read, $(grep -vc ' exit 0 ' $D/l.table.txt) red files"
git checkout -q agent/sal2-wrist-trial; st "ALL DONE tree $(git rev-parse --short=8 HEAD)"
