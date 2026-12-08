#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# wedge.sh <label> <dir of sal-head.rough.glb>: B3011 (3), the black wedge by parts: D2.10's frame 9 on the game's own take, rough, close 13.3 and seat 26.3 degrees
# upright, of the part mask (maskhead.py) and of the mask with every all-skin triangle left out (MASKNOSKIN=1: the piece alone), into /tmp/mouth-proof/b2952/<label>mask and <label>noskin.
l=$1; D=$2; O=/tmp/mouth-proof/b2952
for k in mask noskin; do mkdir -p $O/$l$k
  MASKNOSKIN=$([ $k = noskin ] && echo 1 || echo 0) python3 /tmp/mi/maskhead.py $D/sal-head.rough.glb $D/m.$k.glb | cut -c1-200
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --take D2.10 --frames 9 --head $D/m.$k.glb --out $O/$l$k > $O/log.$l$k.txt 2>&1 || echo FAILED $l $k" | rg -v "guard ok"
  for v in front:front13.3 seat:seat26.3; do for f in $O/$l$k/sal_rough_${v%%:*}_*.png; do [ -f "$f" ] && mv "$f" "${f/_${v%%:*}_/_${v##*:}_}"; done; done
  rm -f $D/m.$k.glb; ls $O/$l$k | tr '\n' ' '; echo
done
echo d > /tmp/mi/wedge.done
