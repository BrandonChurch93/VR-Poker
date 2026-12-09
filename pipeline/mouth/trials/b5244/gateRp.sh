#!/bin/bash
# gateRp.sh: B5244 (4), trial VT90Rp, bar (a): tests/faces.head.vince.test.ts alone, project unit, in the scratch clone /dev/shm/c79 (d3a519d4), with the
# made film file (carry_piece.py) in the film head file's place and nothing else changed (gate79.sh's way). The read as laid is gate79.sh's jr79.laid of
# 11:5x AM. No test file is touched. Then the film head file is put back. Root is not written to.
O=/dev/shm/mi/v79/gate; mkdir -p $O; rm -f /dev/shm/mi/v79/gateRp.done; export TMPDIR=/dev/shm/mi/tmp; cd /dev/shm/c79 || exit 1
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | tail -1 | awk '{print $4}') shm $(df -m /dev/shm | tail -1 | awk '{print $4}') $(date +%T); HEAD $(git rev-parse HEAD)"
g() { S=$(date +%s); echo "$1 film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8) shape_pins.json $(git hash-object pipeline/heads/vince/tripo/shape_pins.json | cut -c1-8) points $(git hash-object pipeline/heads/vince/tripo/shape_pins.points.json | cut -c1-8) test file $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8) head.ts $(git hash-object src/faces/head.ts | cut -c1-8)"
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
cp /dev/shm/mi/v79/VT90Rp/vince-head.film.glb public/assets/men/vince-head.film.glb; g jr79.VT90Rp
git checkout -q -- public/assets/men/vince-head.film.glb; echo "back: film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8); git status --short prints $(git status --short | wc -l) lines; root $(df -m / | tail -1 | awk '{print $4}') MB shm $(df -m /dev/shm | tail -1 | awk '{print $4}') MB"
echo done > /dev/shm/mi/v79/gateRp.done
