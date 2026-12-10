#!/bin/bash
# tally.sh <tag>: the files read alone so far on a tree: done, failed, the failed rows by name.
cd /home/user/see/b5897/alone || exit 9
T=$1; d=0; r=0
for L in *.$T.log; do
  grep -q '^EXIT' $L || continue; d=$((d+1))
  if ! grep -q '^EXIT 0' $L; then r=$((r+1)); echo "RED ${L%.$T.log}: $(grep -E '^ +Tests ' $L | tr -s ' ')"; grep -E '^ (FAIL|×)|^   +×' $L | cut -c1-230 | sort -u | head -8; fi
done
echo "read $d, red files $r; tests: $(cat *.$T.log | grep -E '^ +Tests ' | grep -oE '[0-9]+ passed' | awk '{s+=$1} END{print s}') passed, $(cat *.$T.log | grep -E '^ +Tests ' | grep -oE '[0-9]+ failed' | awk '{s+=$1} END{print s+0}') failed"
