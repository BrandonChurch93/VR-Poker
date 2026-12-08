#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# b2952u.sh <label> <dir of sal-head.<tier>.glb>: B2964: D2.10's frame 9 on the game's own take for one more kind (a head with sal_laughUpperLip held at 1.0 by
# holdtarget.py), both tiers, front 13.3 and seat 26.3 degrees upright, into /tmp/mouth-proof/b2952/<label>/ with the names of b2952.sh.
l=$1; D=$2; O=/tmp/mouth-proof/b2952; mkdir -p $O/$l
for t in rough film; do
  echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --take D2.10 --frames 9 --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.D2.10.txt 2>&1 || echo FAILED $l $t D2.10"
  for f in $O/$l/sal_${t}_front_*.png; do [ -f "$f" ] && mv "$f" "${f/_front_/_front13.3_}"; done
  for f in $O/$l/sal_${t}_seat_*.png; do [ -f "$f" ] && mv "$f" "${f/_seat_/_seat26.3_}"; done
  echo "$l $t drawn $(date +%T)"
done
echo d > /tmp/mi/b2952u.done
