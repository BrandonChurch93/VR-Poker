#!/bin/bash
# B5608 (3): the unit files of the hole, one process at a time, each with its count and time.
# usage: b5608.hole.sh <listfile> <outdir>
L=$1; O=$2; mkdir -p $O
echo "HEAD $(git rev-parse HEAD)  BEGIN $(TZ=America/Boise date '+%-I:%M:%S %p') MT" >> $O/summary.txt
while read -r f; do
  [ -z "$f" ] && continue
  n=$(basename $f .test.ts)
  s=$(TZ=America/Boise date '+%-I:%M:%S %p')
  NO_COLOR=1 npx vitest run --project unit $f > $O/$n.raw.txt 2>&1; x=$?
  if rg -q "No test files found" $O/$n.raw.txt; then NO_COLOR=1 npx vitest run --project nights $f > $O/$n.raw.txt 2>&1; x=$?; p=nights; else p=unit; fi
  e=$(TZ=America/Boise date '+%-I:%M:%S %p')
  t=$(rg "^\s+Tests " $O/$n.raw.txt | sed -E 's/^\s+Tests\s+//'); d=$(rg "^\s+Duration " $O/$n.raw.txt | sed -E 's/^\s+Duration\s+([0-9.]+m?s).*/\1/')
  echo "$f | $p | exit $x | $t | $d | $s to $e" >> $O/summary.txt
done < $L
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p') MT" >> $O/summary.txt
