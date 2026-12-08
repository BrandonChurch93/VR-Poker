#!/bin/bash
# mouthrow.sh K HEAD.film.glb : the second mouth's page rows (tests/world.donnie.mouthpage.test.ts at c95321fa, his scratch
# checkout /tmp/w/mi here, the tree's own pose: headShare 0.6, yaw 22) on a FITTED film head laid by DONNIE_MOUTHPAGE_FILM.
K=$1; H=$2; L=/dev/shm/g/mouthrow.$K.log.txt; cd /tmp/w/mi || exit 1
echo "mouthrow $K head $(sha256sum $H | cut -c1-64) tip $(git rev-parse HEAD) differ $(git status --short | wc -l) skip-worktree $(git ls-files -t | grep -c '^S') start $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | tail -1 | awk '{print $4}') MB" > $L
s=$(date +%s); DONNIE_MOUTHPAGE_FILM=$H npx vitest run --project browser tests/world.donnie.mouthpage -t film > /dev/shm/g/mouthrow.$K.out.txt 2>&1; e=$?
echo "vitest exit $e $(( $(date +%s)-s )) s" >> $L
sed 's/\x1b\[[0-9;]*m//g' /dev/shm/g/mouthrow.$K.out.txt | grep -E "\[mouthpage\]|AssertionError|✓|×|Tests |Test Files|Timeout|timed out" | cut -c1-600 >> $L
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p') differ after $(git status --short | wc -l) free $(df -m / | tail -1 | awk '{print $4}') MB" >> $L; touch /dev/shm/g/mouthrow.$K.done
