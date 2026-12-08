#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainsb1.sh <lot>: Sal's bar 1 (B2139 (4), box cut at the lips B2438 (1)) on a lot fitted over the pair of 231c197cb (/tmp/sal231f/<lot>), both tiers, one draw
# a tier: the four faces from the seat (26.3 degrees upright), the front and both three-quarter views (13.3 degrees upright) and both three-quarter views from
# 0.6 m (sface.sh; the body painted is merge 31's), read in short by sfsum.py. Stills in /tmp/mouth-proof/sal231/bar1/<lot>.
n=$1
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/sface.sh $t /tmp/sal231f/$n /tmp/mouth-proof/sal231/bar1/$n seat,front,left34,right34,left34Near,right34Near rest smile laugh speechWidest > /tmp/mi/sb1.$n.$t.log 2>&1
  python3 /tmp/mi/sfsum.py /tmp/mi/sb1.$n.$t.log > /tmp/mi/sb1.$n.$t.sum 2>&1
done
echo d > /tmp/mi/chainsb1.$n.done
