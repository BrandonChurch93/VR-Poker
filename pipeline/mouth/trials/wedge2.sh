#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# wedge2.sh <label> <rough head glb> ...pairs: B3011 (3): the part mask (maskhead.py) and the plain still of a rough head at D2.10's frame 9 on the game's own take,
# close 13.3 and seat 26.3 degrees upright, into /tmp/mouth-proof/b2952/<label>mask and <label>.
O=/tmp/mouth-proof/b2952
while [ $# -ge 2 ]; do l=$1; g=$2; shift 2
  for k in mask plain; do d=$O/$l$([ $k = mask ] && echo mask); mkdir -p $d; h=$g
    if [ $k = mask ]; then h=/tmp/salw/m.$l.glb; python3 /tmp/mi/maskhead.py $g $h | cut -c1-160; fi
    [ $k = plain ] && [ -f $d/sal_rough_front13.3_D2.10_f9.png ] && continue
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --take D2.10 --frames 9 --head $h --out $d > $O/log.$l$k.txt 2>&1 || echo FAILED $l $k" | rg -v "guard ok"
    for v in front:front13.3 seat:seat26.3; do for f in $d/sal_rough_${v%%:*}_*.png; do [ -f "$f" ] && mv "$f" "${f/_${v%%:*}_/_${v##*:}_}"; done; done
    [ $k = mask ] && rm -f $h
  done; echo "$l drawn $(date +%T)"
done
echo d > /tmp/mi/wedge.done
