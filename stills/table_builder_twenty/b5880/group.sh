#!/bin/bash
# group.sh <hash> <dir>: the table's group on one commit, clean checkout, one run at a time.
cd /home/user/wt || exit 9
H=$1; D=$2; mkdir -p $D; S=$(git rev-parse --short=8 $H); L=$D/group.$S.log
[ -z "$(git status --short)" ] || { echo "TREE NOT CLEAN" > $L; exit 1; }
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || { echo "SOMETHING RUNS" > $L; exit 1; }
git checkout -q --detach $H > $L.checkout 2>&1 || { echo "NO CHECKOUT" > $L; exit 1; }
{ echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $L
NO_COLOR=1 npx vitest run --project unit --project nights tests/table. >> $L 2>&1
{ echo "EXIT $?"; echo "END $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l) disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } >> $L
