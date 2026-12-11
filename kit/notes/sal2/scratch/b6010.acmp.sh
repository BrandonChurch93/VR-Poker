#!/bin/bash
# B6010 (a): each tree's two files beside 0743e0b4's (logs of 6:29 to 6:36 PM MT) and the lay 65ae1d7d's: the count line, every row's name
# and state, every assertion line and printed number line; which rows are red on the tree; and whether the tree reads as the tip or as the lay.
N=/tmp/k/b6010/l; T=/tmp/k/b6002/t; L=/tmp/k/b6002/c; D=/tmp/k/b6010/cmp; mkdir -p $D
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^- |^\+ |^[A-Z][A-Z0-9_ ()]+[ :]" | grep -vE "^ +(Test Files|Tests|Start at|Duration)|^ RUN|^ FAIL" | sed -E 's/ +[0-9]+ms$//' ; }
names() { strip "$1" | grep -E "^ +(×|✓|↓) " | sed -E 's/ +[0-9]+ms$//; s/^ +//'; }
cnt() { strip "$1" | grep -E '^ +Tests ' | tr -s ' '; }
while read n c; do
  grep -q "^$n tsc" /tmp/k/b6010/a.rows.txt || { echo "$n | NOT READ YET"; continue; }
  echo "== $n ($(echo $c | cut -c1-8)): $(grep "^$n tsc" /tmp/k/b6010/a.rows.txt | cut -d'|' -f1-2)"
  grep "error TS" $N/$n.tsc.log | head -3 | cut -c1-230 | sed 's/^/     tsc: /'
  for f in world.sal.bodymask scene.sal.body-wholestep; do
    grep -q "^$n tests/$f.test.ts exit" /tmp/k/b6010/a.rows.txt || { echo "   $f | NOT READ YET"; continue; }
    c1=$(cnt $N/$n.$f.log)
    if [ -z "$c1" ]; then echo "   $f | NO ROW RUN: $(strip $N/$n.$f.log | grep -m1 -E "Error:|Failed to|Cannot find|does not provide" | cut -c1-230)"; continue; fi
    rows $T/$f.log > $D/tip.$f.txt; rows $L/$f.log > $D/lay.$f.txt; rows $N/$n.$f.log > $D/$n.$f.txt
    cmp -s $D/tip.$f.txt $D/$n.$f.txt && a="THE SAME AS 0743e0b4 ($(wc -l < $D/$n.$f.txt) lines read)" || a="differs from 0743e0b4 in $(diff $D/tip.$f.txt $D/$n.$f.txt | grep -c '^[<>]') lines"
    cmp -s $D/lay.$f.txt $D/$n.$f.txt && b="THE SAME AS THE LAY 65ae1d7d" || b="differs from the lay in $(diff $D/lay.$f.txt $D/$n.$f.txt | grep -c '^[<>]') lines"
    echo "   $f |$c1 | $a | $b"
    names $N/$n.$f.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do echo "      RED: $(echo "$r" | cut -c1-150)"; done
  done
done < <(cat /tmp/k/b6010/trees.txt /tmp/k/b6010/trees.x.txt)
