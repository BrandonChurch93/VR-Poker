#!/bin/bash
# gate79.sh: B5244 (4), bar (a) on Vince's head b79ccfcb as the joiner's unread top d3a519d4 holds it. A scratch clone of its own in /dev/shm
# (/dev/shm/c79: d3a519d4, sparse without pipeline/look, the folders under audio, references, public/audio/mp3, public/audio/opus; node_modules a folder of links to the
# clone's, so vite's own cache folder is written in /dev/shm). tests/faces.head.vince.test.ts alone, project unit, TWO reads one after the other:
#   jr79.laid    the tree as d3a519d4 holds it
#   jr79.VT90R   the refit's film file in the film head file's place, nothing else changed
# No test file is touched. Then the film head file is put back. Root is not written to.
O=/dev/shm/mi/v79/gate; mkdir -p $O; rm -f /dev/shm/mi/v79/gate79.done; export TMPDIR=/dev/shm/mi/tmp; cd /dev/shm/c79 || exit 1
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | tail -1 | awk '{print $4}') shm $(df -m /dev/shm | tail -1 | awk '{print $4}') $(date +%T); HEAD $(git rev-parse HEAD)"
g() { S=$(date +%s); echo "$1 film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8) shape_pins.json $(git hash-object pipeline/heads/vince/tripo/shape_pins.json | cut -c1-8) points $(git hash-object pipeline/heads/vince/tripo/shape_pins.points.json | cut -c1-8) test file $(git hash-object tests/faces.head.vince.test.ts | cut -c1-8) head.ts $(git hash-object src/faces/head.ts | cut -c1-8)"
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
g jr79.laid
cp /dev/shm/mi/v79/VT90R79/vince-head.film.glb public/assets/men/vince-head.film.glb; g jr79.VT90R
git checkout -q -- public/assets/men/vince-head.film.glb; echo "back: film $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8); git status --short prints $(git status --short | wc -l) lines; root $(df -m / | tail -1 | awk '{print $4}') MB shm $(df -m /dev/shm | tail -1 | awk '{print $4}') MB"
echo done > /dev/shm/mi/v79/gate79.done
