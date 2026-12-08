#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salrow.sh <label=film glb> ...: B2890 (1): Sal on film at D2.10's peak (the game's own take, frame 35) from the front at 13.3 degrees upright, over merge 31
# (/tmp/wt26): three stills a head: plain, the part mask (maskhead.py) and the part mask with the skin left out (MASKNOSKIN=1). Stills in
# /tmp/mouth-proof/salrow/<label>{,mask,noskin}/sal_film_front_D2.10_f35.png. One draw at a time through slot.sh.
O=/tmp/mouth-proof/salrow; mkdir -p $O
for p in "$@"; do l=${p%%=*}; G=${p##*=}; mkdir -p $O/g
  python3 /tmp/mi/maskhead.py $G $O/g/$l.mask.glb > /dev/null; MASKNOSKIN=1 python3 /tmp/mi/maskhead.py $G $O/g/$l.noskin.glb > /dev/null
  echo "$l: head $G blob $(git -C /home/user/workspace/VR-Poker hash-object $G | cut -c1-8)"
  for k in "$l=$G" "${l}mask=$O/g/$l.mask.glb" "${l}noskin=$O/g/$l.noskin.glb"; do n=${k%%=*}; h=${k##*=}; mkdir -p $O/$n
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers film --views front --take D2.10 --frames 35 --head $h --out $O/$n > $O/log.$n.txt 2>&1 || echo FAILED $n"
  done
done
ls $O/*/*.png | wc -l; echo d > /tmp/mi/salrow.done
