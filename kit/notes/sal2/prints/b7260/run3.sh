#!/bin/bash
# B7280: the ONE second start. On a6f3a7a2's tree: tsc, the scratch read, the 11 files of record in any case, then each red file alone with man.ts as 0743e0b4 has it (put back after). One process at a time. Whole bound 1,380 s.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7260/R3; mkdir -p $O; rm -f $O/done; H=$1; shift; T0=$(date +%s); WHOLE=1380
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
M=src/scenes/sal/built/man.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
mem() { free -m | awk 'NR==2{print $7}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
left() { echo $(( WHOLE - ( $(date +%s) - T0 ) )); }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = "$H" ] || { st "B7280 TREE NOT ON THE SCRATCH COMMIT, no start"; echo NOSTART > $O/done; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B7280 ANOTHER PROCESS RUNS, no start"; echo NOSTART > $O/done; exit 1; }
L=$O/wlow; disk > $L; mem > $O/wmlow
( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; m=$(mem); [ "$m" -lt "$(cat $O/wmlow)" ] && echo $m > $O/wmlow; { [ "$x" -lt 1600 ] || [ "$m" -lt 1600 ]; } && { echo "FLOOR $x $m" >> $O/w.txt; pkill -f vitest; pkill -f 'tsc --noEmit'; }; /bin/sleep 2; done ) & W=$!
SC=tests/zz.sal2.b7280.scratch.test.ts
fin() { rm -f $SC; git checkout -q -- $M; kill $W 2>/dev/null; echo "$1" > $O/done; st "B7280 run ends: $1"; }
gate() { [ "$(disk)" -ge 1640 ] && [ "$(mem)" -ge 1640 ]; }
: > $O/w.txt; : > $O/red.txt
gate || { fin "NOSTART floor"; exit 1; }
st "B7280 start on $H"
t0=$(date +%s); b=$(disk); timeout 300 npx tsc --noEmit > $O/tsc.log 2>&1; e=$?
echo "tsc exit $e, $(( $(date +%s) - t0 )) s of 300, root before $b low $(cat $L), lines $(wc -l < $O/tsc.log)" >> $O/w.txt
if gate; then
  cp /dev/shm/b7260/zz.sal2.b7280.scratch.test.ts $SC
  t0=$(date +%s); b=$(disk); timeout 600 npx vitest run $SC --project unit > $O/t.read.log 2>&1; e=$?; rm -f $SC
  echo "scratch read exit $e, $(( $(date +%s) - t0 )) s of 600, root before $b low $(cat $L)" >> $O/w.txt
  sed 's/\x1b\[[0-9;]*m//g' $O/t.read.log | grep -E 'K7280' | sed 's/^.*K7280 //' > $O/read.txt
else echo "scratch read NOT RUN: floor" >> $O/w.txt; fi
one() { # one <file> <tag>
  local f=$1 tag=$2 r=$(left); [ $r -ge 45 ] || { echo "$f $tag NOT RUN: the whole bound" >> $O/w.txt; return 9; }
  gate || { echo "$f $tag NOT RUN: floor" >> $O/w.txt; return 9; }
  local bd=240; [ $r -lt $bd ] && bd=$r
  local t0=$(date +%s) b=$(disk); timeout $bd npx vitest run tests/$f.test.ts --project unit > $O/t.$f.$tag.log 2>&1; local e=$?
  local c=$(sed 's/\x1b\[[0-9;]*m//g' $O/t.$f.$tag.log | grep -E '^ +Tests ' | tail -1 | sed 's/^ *//')
  echo "$f $tag exit $e, $(( $(date +%s) - t0 )) s of $bd, root before $b low $(cat $L): $c" >> $O/w.txt; st "B7280 $f $tag EXIT $e"
  return $e
}
for f in "$@"; do one $f trial; e=$?; [ $e = 0 ] || [ $e = 9 ] || echo $f >> $O/red.txt; done
if [ -s $O/red.txt ]; then
  git show 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5:$M > $M; echo "man.ts as 0743e0b4 has it: $(git hash-object $M)" >> $O/w.txt
  for f in $(cat $O/red.txt); do one $f base; done
  git checkout -q -- $M; echo "man.ts put back: status $(git status --short | wc -l)" >> $O/w.txt
fi
fin "DONE all"
