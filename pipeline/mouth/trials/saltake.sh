#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# saltake.sh <out name> <line> <frame> <label=dir of sal-head.<tier>.glb> ...: B2776: Sal on the game's own take with the list read (proof.mjs --take: makeTake
# with the line on night.later, loadTake, frame, setCamera, still; the row's own sound, nothing replaced), on the page over merge 31 (/tmp/wt26), views front
# (13.3 degrees upright) and seat (the seat's eye, 26.3 degrees upright), both tiers, each head named served in place of the tree's. Stills in
# /tmp/mouth-proof/sal231/take/<out name>/<label>/sal_<tier>_<view>_<line>_f<frame>.png. One draw at a time through slot.sh.
n=$1; L=$2; F=$3; shift 3; O=/tmp/mouth-proof/sal231/take/$n
for p in "$@"; do l=${p%%=*}; D=${p##*=}; mkdir -p $O/$l
  for t in rough film; do
    echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --take $L --frames $F --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.$L.txt 2>&1 || echo FAILED $l $t $L"
  done
done
cat $O/*/frames.jsonl 2>/dev/null | cut -c1-260
echo d > /tmp/mi/saltake.$n.$L.done
