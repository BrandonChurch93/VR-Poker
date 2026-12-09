#!/bin/bash
# vt90Rgate.sh [label of the fit, default VT90R]: B5188 (3)(a). agent/head-vince 7a0b7d32 (its film head is blob ce2108cb, its rough pair n's b8de1b3f) is
# laid in /tmp/wt231 by files (laytree.sh); tests/faces.head.vince.test.ts alone, project `unit` (no browser file, B2057), is read on it as laid (jr0) and
# again with the refit's FILM file in the film head file's place and nothing else changed (jr1). No test file is touched; one thing at a time. Then the
# draws' tree is laid back.
L=${1:-VT90R}; O=/tmp/vinB/gater; mkdir -p $O; rm -f $O/gate.$L.done; C=7a0b7d3219e0fbe9914431d452c6b4406907e955; W=/home/user/workspace/VR-Poker
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
bash /tmp/mi/laytree.sh $C > $O/jr0.lay 2>&1; cd /tmp/wt231 || exit 1
git -C $W cat-file blob $C:src/faces/head.ts > src/faces/head.ts
g() { S=$(date +%s); for t in film rough; do echo "$1 vince-head.$t.glb blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8) sha256 $(sha256sum public/assets/men/vince-head.$t.glb | cut -c1-12)"; done
  echo "$1 shape_pins.json blob $(git hash-object pipeline/heads/vince/tripo/shape_pins.json | cut -c1-8) points $(git hash-object pipeline/heads/vince/tripo/shape_pins.points.json | cut -c1-8) test file blob $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8)"
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
tail -1 $O/jr0.lay | cut -c1-200
[ -f $O/jr0.json ] || g jr0
cp /tmp/vinB/$L/vince-head.film.glb public/assets/men/vince-head.film.glb
g jr1.$L
git -C $W cat-file blob $C:public/assets/men/vince-head.film.glb > public/assets/men/vince-head.film.glb
bash /tmp/mi/laytree.sh db815417ad0131ac03a38ec32e9ac8a7790b3651 > $O/back.lay 2>&1; cp /tmp/mi/scratchsave/head.caee.ts /tmp/wt231/src/faces/head.ts
echo "back: head.ts $(git -C /tmp/wt231 hash-object /tmp/wt231/src/faces/head.ts | cut -c1-8); $(tail -1 $O/back.lay | cut -c1-160); disk $(df -m / | tail -1 | awk '{print $4}') MB"
echo done > $O/gate.$L.done
