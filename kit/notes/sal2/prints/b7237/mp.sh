#!/bin/bash
# B7237 (a) / B7223 (5): ONE page start: rough with the mended body of e28135b1 served (stills at ticks 1010 and 1090, then flat at 1090), then film (lit and flat at 1090); bound 420 s.   mp.sh
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7223/R; mkdir -p $O; rm -f $O/pdone
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
mem() { free -m | awk 'NR==2{print $7}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B7237-p TREE NOT AT REST, no start"; echo NOSTART > $O/pdone; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B7237-p ANOTHER PROCESS RUNS, stopped"; echo NOSTART > $O/pdone; exit 1; }
[ "$(sha256sum < /dev/shm/b7223/men/sal-body.rough.glb | cut -c1-64)" = bac379b3a2f42ca95a73e92bd6caa9926620dd456dc3bff2bed3fa24a1cc389e ] || { st "B7237-p THE MENDED FILE IS NOT THE SCRATCH COMMIT'S, no start"; echo NOSTART > $O/pdone; exit 1; }
[ "$(mem)" -lt 1640 ] && { st "B7237-p NOT DRAWN: memory under 1640"; echo NOSTART > $O/pdone; exit 1; }
[ "$(disk)" -lt 1640 ] && { st "B7237-p NOT DRAWN: disk under 1640"; echo NOSTART > $O/pdone; exit 1; }
st "B7237-p START on $(git rev-parse HEAD)"
b=$(disk); L=$O/plow; echo $b > $L; mem > $O/pmlow; t0=$(date +%s)
( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; [ "$d" -lt 1600 ] && pkill -f mend.mjs; mm=$(mem); [ "$mm" -lt 1600 ] && pkill -f mend.mjs; [ "$mm" -lt "$(cat $O/pmlow)" ] && echo $mm > $O/pmlow; sleep 1; done ) & W=$!
COPY=/dev/shm/b7223/men/sal-body.rough.glb LIST=/dev/shm/b7223/f/list.all.json timeout 420 node /dev/shm/b7223/mend.mjs $O > $O/page.log 2>&1; e=$?; kill $W 2>/dev/null
pkill -f "vite --port 4196" 2>/dev/null
st "B7237-p rough night 26 with the mended body, stills at 1010 and 1090 and flat; film lit and flat at 1090 EXIT $e, $(( $(date +%s) - t0 )) s of 420, disk before $b low $(cat $L), memory low $(cat $O/pmlow)"
echo "DONE exit $e, $(( $(date +%s) - t0 )) s of 420, root before $b low $(cat $L), memory low $(cat $O/pmlow)" > $O/pdone
