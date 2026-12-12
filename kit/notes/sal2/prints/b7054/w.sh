#!/bin/bash
# B7054 (4): the ONE read zz.b7054.w on the scratch copies in /tmp/b7054/out, tree at rest (ff16c96a), both tiers in one run.
# No start under 1,640 MB; stopped under 1,600 MB. Bound 300 s.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7054/f; mkdir -p $O
export FACES_BODY_DIR=/tmp/b7054/out FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B7054-w TREE NOT AT REST, no start"; echo NOSTART > $O/done; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B7054-w ANOTHER PROCESS RUNS, stopped"; echo NOSTART > $O/done; exit 1; }
d=$(disk); [ "$d" -lt 1640 ] && { st "B7054-w NO START: root $d under 1,640"; echo NOSTART > $O/done; exit 1; }
L=$O/low; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; [ "$x" -lt 1600 ] && pkill -f vitest; sleep 2; done ) & W=$!
t0=$(date +%s); cp /dev/shm/b7054/t/zz.b7054.w.test.ts tests/
timeout 300 npx vitest run tests/zz.b7054.w.test.ts --project unit > $O/t.log 2>&1; e=$?
sed 's/\x1b\[[0-9;]*m//g' $O/t.log | grep -o "^K7054 .*" > $O/l.txt
kill $W 2>/dev/null; rm -f tests/zz.*.ts
st "B7054-w the collar's weight held, both tiers, on $(git rev-parse --short=8 HEAD) EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/l.txt), disk before $d low $(cat $L)"
echo "DONE exit $e" > $O/done
