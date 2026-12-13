#!/bin/bash
# B7260 (4): the ONE start. On the scratch commit's tree: tsc, the scratch read, then the files of record that read the laugh laid over. One process at a time. Whole bound 1,380 s.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7260/R; mkdir -p $O; rm -f $O/done; H=$1; T0=$(date +%s); WHOLE=1380
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
mem() { free -m | awk 'NR==2{print $7}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
left() { echo $(( WHOLE - ( $(date +%s) - T0 ) )); }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = "$H" ] || { st "B7260 TREE NOT ON THE SCRATCH COMMIT, no start"; echo NOSTART > $O/done; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B7260 ANOTHER PROCESS RUNS, no start"; echo NOSTART > $O/done; exit 1; }
L=$O/wlow; disk > $L; mem > $O/wmlow
( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; m=$(mem); [ "$m" -lt "$(cat $O/wmlow)" ] && echo $m > $O/wmlow; { [ "$x" -lt 1600 ] || [ "$m" -lt 1600 ]; } && { echo "FLOOR $x $m" >> $O/w.txt; pkill -f vitest; pkill -f 'tsc --noEmit'; }; /bin/sleep 2; done ) & W=$!
SC=tests/zz.sal2.b7260.scratch.test.ts
fin() { rm -f $SC; kill $W 2>/dev/null; echo "$1" > $O/done; st "B7260 run ends: $1"; }
gate() { [ "$(disk)" -ge 1640 ] && [ "$(mem)" -ge 1640 ]; }
: > $O/w.txt
gate || { fin "NOSTART floor"; exit 1; }
st "B7260 start on $H"
t0=$(date +%s); b=$(disk); timeout 300 npx tsc --noEmit > $O/tsc.log 2>&1; e=$?
echo "tsc exit $e, $(( $(date +%s) - t0 )) s of 300, root before $b low $(cat $L), lines $(wc -l < $O/tsc.log)" >> $O/w.txt
[ $e = 0 ] || { fin "DONE red tsc"; exit 2; }
gate || { fin "DONE floor before the read"; exit 3; }
cp /dev/shm/b7260/zz.sal2.b7260.scratch.test.ts $SC
t0=$(date +%s); b=$(disk); timeout 600 npx vitest run $SC --project unit > $O/t.read.log 2>&1; e=$?; rm -f $SC
echo "scratch read exit $e, $(( $(date +%s) - t0 )) s of 600, root before $b low $(cat $L)" >> $O/w.txt
sed 's/\x1b\[[0-9;]*m//g' $O/t.read.log | grep -E 'K7260' | sed 's/^.*K7260 //' > $O/read.txt
[ $e = 0 ] || { fin "DONE red read"; exit 2; }
shift
for f in "$@"; do
  r=$(left); [ $r -ge 60 ] || { echo "$f NOT RUN: the whole bound" >> $O/w.txt; continue; }
  gate || { fin "DONE floor $f"; exit 3; }
  bd=240; [ $r -lt $bd ] && bd=$r
  t0=$(date +%s); b=$(disk); timeout $bd npx vitest run tests/$f.test.ts --project unit > $O/t.$f.log 2>&1; e=$?
  c=$(sed 's/\x1b\[[0-9;]*m//g' $O/t.$f.log | grep -E '^ +Tests ' | tail -1 | sed 's/^ *//')
  echo "$f exit $e, $(( $(date +%s) - t0 )) s of $bd, root before $b low $(cat $L): $c" >> $O/w.txt; st "B7260 $f EXIT $e"
done
fin "DONE all"
