#!/bin/bash
# B6002 (b): each file read on 9c34e8e3 (the lay anew on 0743e0b4) beside its reading on the lay anew 8dc9c5cd (on 3d532969): the count
# line, every row's name and state, every assertion line and printed number line. (c): the two files on the lay alone 65ae1d7d beside both.
N=/tmp/k/b6002/r; O=/tmp/k/b5950/l; D=/tmp/k/b6002/cmp; C=/tmp/k/b6002/c
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^- |^\+ |^[A-Z][A-Z0-9_ ()]+[ :]" | grep -vE "^ +(Test Files|Tests|Start at|Duration)|^ RUN|^ FAIL" | sed -E 's/ +[0-9]+ms$//' ; }
names() { strip "$1" | grep -E "^ +(×|✓|↓) " | sed -E 's/ +[0-9]+ms$//; s/^ +//'; }
cnt() { strip "$1" | grep -E '^ +Tests ' | tr -s ' '; }
for n in scene.sal.keys-part scene.sal.body-wholestep world.sal.bodymask scene.sal.idle-sipcut scene.sal.lip-rim scene.sal.rough-lid-dots-and-crease table.keysend scene.sal.b2701-iris-lower-arc.browser scene.sal.lid-rim.browser scene.sal.lower-lip-step.browser; do
  [ -f $N/$n.log ] && grep -q "^tests/$n.test.ts exit" /tmp/k/b6002/r.rows.txt || { echo "$n | NOT READ YET"; continue; }
  rows $O/$n.log > $D/old.$n.txt; rows $N/$n.log > $D/new.$n.txt
  if cmp -s $D/old.$n.txt $D/new.$n.txt; then same="THE SAME ($(wc -l < $D/old.$n.txt) lines read)"; else same="DIFFERS ($(diff $D/old.$n.txt $D/new.$n.txt | grep -c '^[<>]') lines)"; fi
  echo "$n | 8dc9c5cd:$(cnt $O/$n.log) | 9c34e8e3:$(cnt $N/$n.log) | $same"
  names $N/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do names $O/$n.log | grep "^×" | grep -qF -- "$r" || echo "   NEW RED ON 9c34e8e3, NOT RED ON 8dc9c5cd | $(echo "$r" | cut -c1-170)"; done
  names $O/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do names $N/$n.log | grep "^×" | grep -qF -- "$r" || echo "   RED ON 8dc9c5cd, NOT RED ON 9c34e8e3 | $(echo "$r" | cut -c1-170)"; done
done
echo "(c) the lay alone 65ae1d7d:"
for n in world.sal.bodymask scene.sal.body-wholestep; do
  [ -f $C/$n.log ] && grep -q "^tests/$n.test.ts exit" /tmp/k/b6002/c.rows.txt || { echo "$n | NOT READ YET"; continue; }
  rows $C/$n.log > $D/lay.$n.txt
  if cmp -s $D/lay.$n.txt $D/new.$n.txt; then same="THE SAME AS ON 9c34e8e3 ($(wc -l < $D/lay.$n.txt) lines read)"; else same="DIFFERS FROM 9c34e8e3 ($(diff $D/lay.$n.txt $D/new.$n.txt | grep -c '^[<>]') lines)"; fi
  echo "$n | 65ae1d7d:$(cnt $C/$n.log) | 9c34e8e3:$(cnt $N/$n.log) | $same"
  names $N/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do
    s=$(names $C/$n.log | grep -F -- "$r" | head -1); case "$s" in "× "*) w="RED ON THE LAY ALONE (turned red by the keys' files)";; "✓ "*) w="GREEN ON THE LAY ALONE (turned red by 45814ad0)";; *) if cnt $C/$n.log | grep -q failed; then w="ROW NOT FOUND ON THE LAY ALONE"; else w="GREEN ON THE LAY ALONE (the file is green whole; turned red by 45814ad0)"; fi;; esac
    echo "   $w | $(echo "$r" | cut -c1-170)"
  done
  names $C/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do names $N/$n.log | grep "^×" | grep -qF -- "$r" || echo "   RED ON THE LAY ALONE, NOT RED ON 9c34e8e3 | $(echo "$r" | cut -c1-170)"; done
done
