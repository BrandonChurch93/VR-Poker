#!/bin/bash
# B5950 (4c): each red own file on the lay anew 8dc9c5cd beside its reading on 45814ad0: count line, every row's name and state, every
# assertion line and printed number line, line by line (the pattern of b5950.cmp.sh).
O=/tmp/k/b5906; N=/tmp/k/b5950/l; D=/tmp/k/b5950
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^- |^\+ |^[A-Z][A-Z0-9_ ()]+[ :]" | grep -vE "^ +(Test Files|Tests|Start at|Duration)|^ RUN|^ FAIL" | sed -E 's/ +[0-9]+ms$//' ; }
cnt() { strip "$1" | grep -E '^ +Tests ' | tr -s ' '; }
for n in scene.sal.body-wholestep scene.sal.idle-sipcut scene.sal.lip-rim scene.sal.rough-lid-dots-and-crease world.sal.bodymask scene.sal.b2701-iris-lower-arc.browser scene.sal.lid-rim.browser scene.sal.lower-lip-step.browser; do
  rows $O/ob.$n.log > $D/lc.old.$n.txt; rows $N/$n.log > $D/lc.new.$n.txt
  if cmp -s $D/lc.old.$n.txt $D/lc.new.$n.txt; then same="THE SAME ($(wc -l < $D/lc.old.$n.txt) lines read, $(grep -c '^ *×' $D/lc.old.$n.txt) red rows)"; else same="DIFFERS ($(diff $D/lc.old.$n.txt $D/lc.new.$n.txt | grep -c '^[<>]') lines)"; fi
  echo "$n | 45814ad0:$(cnt $O/ob.$n.log) | lay anew:$(cnt $N/$n.log) | $same"
done
# keys-part: on 45814ad0 read in two halves of 8 rows (b5876 b.keyspart.log, b.keyspart2.log)
( rows /tmp/k/b5876/b.keyspart.log; rows /tmp/k/b5876/b.keyspart2.log ) | grep -v "↓" | sort > $D/lc.old.keys-part.txt
rows $N/scene.sal.keys-part.log | grep -v "↓" | sort > $D/lc.new.keys-part.txt
if cmp -s $D/lc.old.keys-part.txt $D/lc.new.keys-part.txt; then same="THE SAME ($(wc -l < $D/lc.old.keys-part.txt) lines read, sorted, $(grep -c '^ *×' $D/lc.old.keys-part.txt) red rows)"; else same="DIFFERS ($(diff $D/lc.old.keys-part.txt $D/lc.new.keys-part.txt | grep -c '^[<>]') lines)"; fi
echo "scene.sal.keys-part | 45814ad0 (two halves):$(cnt /tmp/k/b5876/b.keyspart.log) +$(cnt /tmp/k/b5876/b.keyspart2.log) | lay anew:$(cnt $N/scene.sal.keys-part.log) | $same"
