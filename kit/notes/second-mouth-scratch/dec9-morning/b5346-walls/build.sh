#!/bin/bash
# SCRATCH build.sh <commit> <name>: the mouth's own tool over the head pair of 708fd2123 in /tmp/wtJ at <commit>; what changes is copied to /tmp/s99/made.<name>/; both files' sha256 are printed whether they change or not.
S1=$1; N=$2; H=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; D=/tmp/s99/build.$N; rm -f $D.done; rm -rf /tmp/s99/made.$N; mkdir -p /tmp/s99/made.$N
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F" > $D.prog
[ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $S1 || { echo NOCHECKOUT > $D.done; exit 1; }
T0=$(date +%s); PYTHONDONTWRITEBYTECODE=1 timeout 1200 bash pipeline/mouth/build.sh donnie $H public/assets/men > $D.build.out 2> $D.build.err; echo "build.sh exit $? after $(( $(date +%s) - T0 )) s" >> $D.prog
T0=$(date +%s); PYTHONDONTWRITEBYTECODE=1 timeout 1200 python3 pipeline/mouth/bytes_record.py donnie $H public/assets/men > $D.rec.out 2> $D.rec.err; echo "bytes_record.py exit $? after $(( $(date +%s) - T0 )) s" >> $D.prog
rm -rf pipeline/mouth/__pycache__
echo "after: film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-64) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-64)" >> $D.prog
git status --short > $D.status; echo "files that differ from the tree: $(wc -l < $D.status)" >> $D.prog; cat $D.status >> $D.prog
for f in $(git status --short | cut -c4-); do [ -f "$f" ] && { mkdir -p /tmp/s99/made.$N/$(dirname $f); cp "$f" /tmp/s99/made.$N/$f; echo "made $f $(stat -c %s $f) B $(sha256sum $f | cut -c1-64)" >> $D.prog; }; done
git checkout -q -- . ; git clean -fdq pipeline/mouth public/assets/men 2>/dev/null; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
