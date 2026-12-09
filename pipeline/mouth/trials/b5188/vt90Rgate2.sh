#!/bin/bash
# vt90Rgate2.sh: B5188 (3), the second fit's read of line 1018 and, beside it, the same row against the head's pin files written anew.
# agent/head-vince 7a0b7d32 is laid in /tmp/wt231 by layback.py writekeep (the files 7a0b7d32 does not hold are left standing: the first gate's lay back
# by laytree.sh wrote 878 MB the tree had never held and filled the disk). tests/faces.head.vince.test.ts alone, project unit, ONE read:
#   jr2.VT90R       the fit (closing off; the fit with the closing on is the same file byte for byte) in the film head file's place, the two pin
#                   files those of agent/head-vince-pins-placed 18e624e4 (unplaced, named to no one)
# No test file is touched. Then the tree is laid back to db815417 and head.ts put back.
O=/tmp/vinB/gater; C=7a0b7d3219e0fbe9914431d452c6b4406907e955; N=18e624e42a7af100d3841deafce0565a09765a6b; W=/home/user/workspace/VR-Poker; B=db815417ad0131ac03a38ec32e9ac8a7790b3651; rm -f $O/gate2.done
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
python3 /tmp/mi/layback.py $B $C writekeep > $O/jr1c.lay 2>&1; tail -1 $O/jr1c.lay | cut -c1-200; cd /tmp/wt231 || exit 1
git -C $W cat-file blob $C:src/faces/head.ts > src/faces/head.ts
g() { S=$(date +%s); echo "$1 film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8) shape_pins.json $(git hash-object pipeline/heads/vince/tripo/shape_pins.json | cut -c1-8) points $(git hash-object pipeline/heads/vince/tripo/shape_pins.points.json | cut -c1-8) test file $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8)"
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
# the second fit's film file came out the first's byte for byte (sha256 785e7065…): its read of the row is the first's (jr1.VT90R, 27); not run again
for f in shape_pins.json shape_pins.points.json; do git -C $W cat-file blob $N:pipeline/heads/vince/tripo/$f > pipeline/heads/vince/tripo/$f; done
cp /tmp/vinB/VT90R/vince-head.film.glb public/assets/men/vince-head.film.glb; g jr2.VT90R
git -C $W cat-file blob $C:public/assets/men/vince-head.film.glb > public/assets/men/vince-head.film.glb
for f in shape_pins.json shape_pins.points.json; do git -C $W cat-file blob $C:pipeline/heads/vince/tripo/$f > pipeline/heads/vince/tripo/$f; done
python3 /tmp/mi/layback.py $C $B write > $O/back2.lay 2>&1; cp /tmp/mi/scratchsave/head.caee.ts /tmp/wt231/src/faces/head.ts
echo "back: head.ts $(git -C /tmp/wt231 hash-object /tmp/wt231/src/faces/head.ts | cut -c1-8); $(tail -1 $O/back2.lay | cut -c1-200); disk $(df -m / | tail -1 | awk '{print $4}') MB"
echo done > $O/gate2.done
