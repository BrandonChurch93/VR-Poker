#!/bin/bash
# B7237: tests/scene.sal.collar-cap.test.ts on the scratch commit's tree, bound 240 s; then the tree back at rest.   wc.sh
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7223/R; rm -f $O/cdone
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
mem() { free -m | awk 'NR==2{print $7}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B7237-c TREE NOT AT REST, no start"; echo NOSTART > $O/cdone; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B7237-c ANOTHER PROCESS RUNS, stopped"; echo NOSTART > $O/cdone; exit 1; }
{ [ "$(disk)" -ge 1640 ] && [ "$(mem)" -ge 1640 ]; } || { st "B7237-c NO START: floor"; echo NOSTART > $O/cdone; exit 1; }
git checkout -q agent/sal2-collar-gate-trial && [ "$(git rev-parse HEAD)" = e28135b103bda35f9a4053ed5b7d98d55a7bbd36 ] || { st "B7237-c the scratch tree not reached"; git checkout -q agent/sal2-wrist-trial; echo NOSTART > $O/cdone; exit 1; }
L=$O/clow; disk > $L; mem > $O/cmlow; b=$(disk); t0=$(date +%s)
( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; m=$(mem); [ "$m" -lt "$(cat $O/cmlow)" ] && echo $m > $O/cmlow; { [ "$x" -lt 1600 ] || [ "$m" -lt 1600 ]; } && pkill -f vitest; sleep 1; done ) & W=$!
timeout 240 npx vitest run tests/scene.sal.collar-cap.test.ts --project unit > $O/t.scene.sal.collar-cap.log 2>&1; e=$?; kill $W 2>/dev/null
c=$(sed 's/\x1b\[[0-9;]*m//g' $O/t.scene.sal.collar-cap.log | grep -E '^ +Tests ' | tail -1 | sed 's/^ *//')
git checkout -q agent/sal2-wrist-trial
st "B7237-c scene.sal.collar-cap on e28135b1 EXIT $e; tree back at $(git rev-parse --short HEAD)"
echo "scene.sal.collar-cap exit $e, $(( $(date +%s) - t0 )) s of 240, root before $b low $(cat $L), memory low $(cat $O/cmlow): $c; tree back at $(git rev-parse HEAD), status $(git status --short | wc -l)" > $O/cdone
