#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# saltake2.sh <out name> <line> <frame> <preset> <label=dir of sal-head.<tier>.glb> ...: saltake.sh with the take's preset named (B3630 (2): the faces' owner's
# frame D2.10 f9 is on night.first; proof.mjs's seed stays 1987, his is 1988, said beside the numbers). Stills as saltake.sh's.
n=$1; L=$2; F=$3; P=$4; shift 4; O=/tmp/mouth-proof/sal231/take/$n
for p in "$@"; do l=${p%%=*}; D=${p##*=}; mkdir -p $O/$l
  for t in rough film; do
    echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --take $L --frames $F --preset $P --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.$L.txt 2>&1 || echo FAILED $l $t $L"
  done
done
cat $O/*/frames.jsonl 2>/dev/null | cut -c1-260
echo d > /tmp/mi/saltake.$n.$L.done
