#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sal124.sh <fit dir> <out name> [tick] [tiers]: B2666 (4): Sal at his own line F1.03, the laugh at tick 124 after its start (the game drives the face and the head's
# pitch; proof.mjs --head --faces laugh --ticks 124), the view named front (the eye along his facing at the seat's distance, 13.3 degrees upright), over merge 31
# (/tmp/wt26). Four stills a tier: the fitted head as it is (plain), the same with the lips' skin left out (nolips.py), and both again as the part mask
# (maskhead.py). Stills in /tmp/mouth-proof/sal231/f124/<out name>/{plain,nolips,plainmask,nolipsmask}/. One draw at a time through slot.sh.
D=$1; n=$2; T=${3:-124}; tiers=${4:-rough film}; O=/tmp/mouth-proof/sal231/f124/$n; mkdir -p $O $D/nl
for t in $tiers; do
  python3 /tmp/mi/nolips.py $D/sal-head.$t.glb $D/nl/nolips.$t.glb
  python3 /tmp/mi/maskhead.py $D/sal-head.$t.glb $D/nl/plainmask.$t.glb > $D/nl/plainmask.$t.note 2>&1; python3 /tmp/mi/maskhead.py $D/nl/nolips.$t.glb $D/nl/nolipsmask.$t.glb > $D/nl/nolipsmask.$t.note 2>&1
  for k in plain nolips plainmask nolipsmask; do g=$D/nl/$k.$t.glb; [ $k = plain ] && g=$D/sal-head.$t.glb
    echo "$k $t: head $g blob $(git -C /home/user/workspace/VR-Poker hash-object $g | cut -c1-8)"
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front --faces laugh --ticks $T --head $g --out $O/$k > $O/log.$k.$t.txt 2>&1 || echo FAILED $k $t"
    [ $k = plain ] || rm -f $g
  done
done
cat $O/*/ticks.jsonl 2>/dev/null | cut -c1-200
echo d > /tmp/mi/sal124.$n.done
