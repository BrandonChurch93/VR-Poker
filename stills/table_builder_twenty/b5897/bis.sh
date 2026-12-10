#!/bin/bash
# bis.sh <hash>: B5897 (2d): the fan-steps file's first row alone on one link of the joined line. One run at a time.
cd /home/user/wt || exit 9
H=$1; S=$(git rev-parse --short=8 $H); L=/home/user/see/b5897/bis.$S.log
[ -z "$(git status --short)" ] || { echo "TREE NOT CLEAN" > $L; exit 1; }
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || { echo "SOMETHING RUNS" > $L; exit 1; }
git checkout -q --detach $H > $L.checkout 2>&1 || { echo "NO CHECKOUT" > $L; exit 1; }
{ echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $L
NO_COLOR=1 npx vitest run --project unit --project nights tests/table.fansteps.test.ts -t "rough, the whole night" >> $L 2>&1
{ echo "END $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l) disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } >> $L
