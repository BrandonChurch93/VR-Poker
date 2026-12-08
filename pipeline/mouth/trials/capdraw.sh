#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# capdraw.sh <name> <tier> <fromMm> <toMm> <cap>: capsides.py on VT28's fitted head, the room still (vb29.sh), then hollowred.py against VT28's mask (the points do not move).
n=$1; t=$2; python3 /tmp/mi/capsides.py /tmp/vin85/VT28/vince-head.$t.glb /tmp/vin85/VT28u/cap.$t.glb $3 $4 $5
/tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/VT28u/cap.$t.glb $n | rg -v "guard ok"; rm -f /tmp/vin85/VT28u/cap.$t.glb
python3 /tmp/mi/hollowred.py /tmp/mouth-proof/vb29/$n/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/VT28mask/vince_${t}_cam_laugh.png "$n $t ($3 to $4 mm, cap $5)"
echo d > /tmp/mi/capdraw.done
