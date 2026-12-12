#!/bin/bash
# B7054 (4): the ONE bake, scratch: copies of the two committed body files under /tmp/b7054/out, the trial's script on them. Nothing in the tree is written.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b7054/f; mkdir -p $O /tmp/b7054/out
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B7054-b TREE NOT AT REST, no start"; echo NOSTART > $O/b.done; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite|tsx')" = 0 ] || { st "B7054-b ANOTHER PROCESS RUNS, stopped"; echo NOSTART > $O/b.done; exit 1; }
d=$(disk); [ "$d" -lt 1640 ] && { st "B7054-b NO START: root $d under 1,640"; echo NOSTART > $O/b.done; exit 1; }
L=$O/b.low; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; [ "$x" -lt 1600 ] && pkill -f tsx; sleep 2; done ) & W=$!
t0=$(date +%s); cp public/assets/men/sal-body.rough.glb public/assets/men/sal-body.film.glb /tmp/b7054/out/
FACES_BODY_DIR=/tmp/b7054/out FACES_HEAD_DIR=public/assets/men timeout 180 npx tsx /dev/shm/b7054/t/trial.b7054.mts > $O/b.log 2>&1; e=$?
kill $W 2>/dev/null
{ echo "committed: $(sha256sum public/assets/men/sal-body.rough.glb public/assets/men/sal-body.film.glb | cut -c1-16 | tr '\n' ' ')"; echo "scratch:   $(sha256sum /tmp/b7054/out/sal-body.rough.glb /tmp/b7054/out/sal-body.film.glb | cut -c1-16 | tr '\n' ' ')"; ls -l /tmp/b7054/out | awk 'NR>1{print $5, $9}'; } > $O/b.sha
st "B7054-b the trial's bake into /tmp/b7054/out EXIT $e, $(( $(date +%s) - t0 )) s, disk before $d low $(cat $L)"
echo "DONE exit $e" > $O/b.done
