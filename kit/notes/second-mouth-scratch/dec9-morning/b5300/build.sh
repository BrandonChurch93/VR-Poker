#!/bin/bash
# SCRATCH build.sh <S1 commit> (B5300 (4)(b)): the mouth's own tool over the head pair of 708fd2123, in the run tree /tmp/wtJ at S1:
#   bash pipeline/mouth/build.sh donnie <the commit the line's bytes.json names for Donnie> public/assets/men
#   python3 pipeline/mouth/bytes_record.py donnie <the same> public/assets/men
# What the two change in the tree is copied to /tmp/s95/made/ with its path; the tree is put back at 4afd7ee6e. Wall cap 1,200 s on each.
S1=$1; H=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; D=/tmp/s95/build; rm -f $D.done; rm -rf /tmp/s95/made; mkdir -p /tmp/s95/made
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F" > $D.prog
[ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $S1 || { echo NOCHECKOUT > $D.done; exit 1; }
echo "tree $(git rev-parse HEAD); before: film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-16) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-16); the line's record names $(python3 -c "import json; print(json.load(open('pipeline/mouth/built/bytes.json'))['men']['donnie']['from'])")" >> $D.prog
T0=$(date +%s); PYTHONDONTWRITEBYTECODE=1 timeout 1200 bash pipeline/mouth/build.sh donnie $H public/assets/men > $D.build.out 2> $D.build.err; echo "build.sh exit $? after $(( $(date +%s) - T0 )) s" >> $D.prog; cat $D.build.out >> $D.prog
T0=$(date +%s); PYTHONDONTWRITEBYTECODE=1 timeout 1200 python3 pipeline/mouth/bytes_record.py donnie $H public/assets/men > $D.rec.out 2> $D.rec.err; echo "bytes_record.py exit $? after $(( $(date +%s) - T0 )) s" >> $D.prog; cat $D.rec.out >> $D.prog
rm -rf pipeline/mouth/__pycache__
git status --short > $D.status; cat $D.status >> $D.prog
for f in $(git status --short | cut -c4-); do [ -f "$f" ] && { mkdir -p /tmp/s95/made/$(dirname $f); cp "$f" /tmp/s95/made/$f; echo "made $f $(stat -c %s $f) B $(sha256sum $f | cut -c1-64)" >> $D.prog; }; done
git checkout -q -- . ; git clean -fdq pipeline/mouth public/assets/men 2>/dev/null; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
