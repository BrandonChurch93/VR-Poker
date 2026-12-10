#!/bin/bash
# B5906 (4): each red file of the build 675acb13 against its read on 45814ad0: the failing rows and their numbers, line by line.
D=/tmp/k/b5906
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^MEASURED|^B2701_IRIS_ARC" | sed -E 's/ [0-9]+ms$//' ; }
for f in $(grep -v " exit 0 " $D/m.own.txt | cut -d' ' -f1); do
  n=$(basename $f .test.ts)
  if [ ! -f $D/ob.$n.log ]; then echo "$n: no read on 45814ad0"; continue; fi
  rows $D/o.$n.log > $D/c.o.$n.txt; rows $D/ob.$n.log > $D/c.ob.$n.txt
  if cmp -s $D/c.o.$n.txt $D/c.ob.$n.txt; then echo "$n: SAME rows and numbers ($(wc -l < $D/c.o.$n.txt) lines read; $(grep -c '^ *×' $D/c.o.$n.txt) red rows)"
  else echo "$n: DIFFERS ($(diff $D/c.o.$n.txt $D/c.ob.$n.txt | grep -c '^[<>]') lines)"; fi
done
