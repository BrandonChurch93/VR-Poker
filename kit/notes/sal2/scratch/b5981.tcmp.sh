#!/bin/bash
# B5981 (2): each file read on the joined tip 3d532969 alone beside its reading on the lay anew 8dc9c5cd (the same rows and numbers as on
# 45814ad0): count line, every row's name and state, every assertion line and printed number line; and for each red row of the lay anew
# its state on the tip.
N=/tmp/k/b5981/t; O=/tmp/k/b5950/l; D=/tmp/k/b5981
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^- |^\+ |^[A-Z][A-Z0-9_ ()]+[ :]" | grep -vE "^ +(Test Files|Tests|Start at|Duration)|^ RUN|^ FAIL" | sed -E 's/ +[0-9]+ms$//' ; }
names() { strip "$1" | grep -E "^ +(×|✓|↓) " | sed -E 's/ +[0-9]+ms$//; s/^ +//'; }
cnt() { strip "$1" | grep -E '^ +Tests ' | tr -s ' '; }
for n in scene.sal.idle-sipcut scene.sal.lip-rim scene.sal.rough-lid-dots-and-crease world.sal.bodymask table.fansteps table.loosesteps scene.sal.body-wholestep scene.sal.b2701-iris-lower-arc.browser scene.sal.lid-rim.browser scene.sal.lower-lip-step.browser; do
  [ -f $N/$n.log ] || { echo "$n | NOT READ YET"; continue; }
  rows $O/$n.log > $D/tc.lay.$n.txt; rows $N/$n.log > $D/tc.tip.$n.txt
  if cmp -s $D/tc.lay.$n.txt $D/tc.tip.$n.txt; then same="THE SAME ($(wc -l < $D/tc.lay.$n.txt) lines read)"; else same="DIFFERS ($(diff $D/tc.lay.$n.txt $D/tc.tip.$n.txt | grep -c '^[<>]') lines)"; fi
  echo "$n | the lay anew:$(cnt $O/$n.log) | the tip alone:$(cnt $N/$n.log) | $same"
  names $O/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do
    s=$(names $N/$n.log | grep -F -- "$r" | head -1); case "$s" in "× "*) w="RED ON THE TIP WITHOUT ME";; "✓ "*) w="RED ONLY WITH 45814ad0 (green on the tip)";; *) if cnt $N/$n.log | grep -q failed; then w="ROW NOT FOUND ON THE TIP"; else w="RED ONLY WITH 45814ad0 (the file is green whole on the tip; a green row is not printed by name)"; fi;; esac
    echo "   $w | $(echo "$r" | cut -c1-170)"
  done
  names $N/$n.log | grep "^×" | sed 's/^× //' | while IFS= read -r r; do names $O/$n.log | grep "^×" | grep -qF -- "$r" || echo "   RED ON THE TIP, NOT RED ON THE LAY ANEW | $(echo "$r" | cut -c1-170)"; done
done
