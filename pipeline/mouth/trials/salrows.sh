#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salrows.sh <fit dir> <out name> [tiers]: B2715: Sal's upper row at the peak of each of his laughing rows that has a sound on the join (salpeaks.ts: the tick
# after the row's start at which the jaw's drive of the game's own laughSoundAt is highest), on the game's own page over merge 31 (/tmp/wt26; proof.mjs --line
# --ticks, the game drives the face and the head's pitch), the view named front (13.3 degrees upright), the head as the part mask (maskhead.py). uprow1.py reads
# each still. One draw at a time through slot.sh. Stills in /tmp/mouth-proof/sal231/rows/<out name>/<row>/sal_<tier>_front_laugh_t<tick>.png.
D=$1; n=$2; tiers=${3:-rough film}; O=/tmp/mouth-proof/sal231/rows/$n; mkdir -p $O $D/nl
ROWS="F1.03:136 F1.04:56 D1.r01:14 D1.r03:10 B2.r01:32 G5.r01:26"
for t in $tiers; do
  g=$D/nl/rowsmask.$t.glb; python3 /tmp/mi/maskhead.py $D/sal-head.$t.glb $g > $D/nl/rowsmask.$t.note 2>&1
  echo "$t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
  for r in $ROWS; do id=${r%%:*}; T=${r##*:}
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front --faces laugh --line $id --ticks $T --head $g --out $O/$id > $O/log.$id.$t.txt 2>&1 || echo FAILED $id $t"
    python3 /tmp/mi/uprow1.py $O/$id/sal_${t}_front_laugh_t$T.png 0.333 300,780 "L4 $t $id tick $T"
  done
  rm -f $g
done
cat $O/*/ticks.jsonl 2>/dev/null | cut -c1-200
echo d > /tmp/mi/salrows.$n.done
