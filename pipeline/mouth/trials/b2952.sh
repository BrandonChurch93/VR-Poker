#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# b2952.sh <label=dir of sal-head.<tier>.glb> ...: B2952 (2): Sal on the page over merge 31 (/tmp/wt26), each head named served in place of the tree's, both tiers:
# the smile (proof.mjs --faces smile: the game's own face code, the laugh's action with no sound), the laugh's peak on the game's own take (F1.03 frame 124) and
# D2.10's frame 9 on the game's own take; views front (13.3 degrees upright) and seat (the seat's eye, 26.3 degrees upright). One draw at a time through slot.sh.
# Stills in /tmp/mouth-proof/b2952/<label>/, the angle in each name (B1839).
O=/tmp/mouth-proof/b2952
for t in rough film; do for p in "$@"; do l=${p%%=*}; D=${p##*=}; mkdir -p $O/$l
  echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --faces smile --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.smile.txt 2>&1 || echo FAILED $l $t smile"
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --take F1.03 --frames 124 --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.F1.03.txt 2>&1 || echo FAILED $l $t F1.03"
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --take D2.10 --frames 9 --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.D2.10.txt 2>&1 || echo FAILED $l $t D2.10"
  for f in $O/$l/sal_${t}_front_*.png; do [ -f "$f" ] && mv "$f" "${f/_front_/_front13.3_}"; done
  for f in $O/$l/sal_${t}_seat_*.png; do [ -f "$f" ] && mv "$f" "${f/_seat_/_seat26.3_}"; done
  echo "$l $t drawn $(date +%T)"
done; done
cat $O/*/frames.jsonl 2>/dev/null | cut -c1-240
echo d > /tmp/mi/b2952.done
