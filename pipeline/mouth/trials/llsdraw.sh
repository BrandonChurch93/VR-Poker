#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# llsdraw.sh <tier> <line> <frame> <label=dir of sal-head.<tier>.glb> ...: B3677 (3), stills for the print of which px make the lower lip's step that
# tests/scene.sal.lower-lip-step.browser.test.ts counts: Sal on the game's take (night.first, seed 1988, as the row's), from the seat's eye at 13.3 degrees
# (proof_seed.mjs's view seat6, 1,080 by 1,080; the row's own picture is 640 by 480 at 13.3 degrees, so 2.25 px here are 1 px there), on tree b09bcdfe5
# (/tmp/wt26), each head named served in place of the tree's. Stills /tmp/mouth-proof/lls/<label>/sal_<tier>_seat6_<line>_f<frame>.png. One draw at a time.
t=$1; L=$2; F=$3; shift 3; O=/tmp/mouth-proof/lls
for p in "$@"; do l=${p%%=*}; D=${p##*=}; mkdir -p $O/$l
  echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
  /tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt26 && node pipeline/mouth/proof_seed.mjs --man Sal --tiers $t --views ${LLSVIEW:-seat6} --size ${LLSSIZE:-1080} --take $L --frames $F --preset night.first --seed 1988 --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.$L.txt 2>&1 || echo FAILED $l $t $L"
done
cat $O/*/frames.jsonl 2>/dev/null | cut -c1-260
echo d > /tmp/mi/llsdraw.done
