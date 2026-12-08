#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v37.sh <name> <tiers> [fovs] [mask: 1|0]: a shape trial of Vince drawn on the light's tree /tmp/wtL (f214057cc, his switch off): the plain stills at each fov
# (vl4.sh; /tmp/mouth-proof/vl4/<name>_<fov>/), the part mask's still at 13.3 degrees (maskhead.py; /tmp/mouth-proof/vl4/<name>mask_13.3/), then vlow.py's read.
# The fit is /tmp/vin85/<name>/ (fitvin3.sh). One draw at a time through slot.sh.
n=$1; TIERS=${2:-rough film}; FOVS=${3:-13.3 26.3}; MASK=${4:-1}
for t in $TIERS; do
  for f in $FOVS; do /tmp/mi/slot.sh /tmp/mi/vl4.sh $t /tmp/vin85/$n/vince-head.$t.glb $n 0 $f | rg -v "guard ok"; done
  if [ "$MASK" = 1 ]; then python3 /tmp/mi/maskhead.py /tmp/vin85/$n/vince-head.$t.glb /tmp/vin85/$n/mask.$t.glb > /tmp/vin85/$n/mask.$t.note 2>&1
    /tmp/mi/slot.sh /tmp/mi/vl4.sh $t /tmp/vin85/$n/mask.$t.glb ${n}mask 0 13.3 | rg -v "guard ok"
    python3 /tmp/mi/vlow.py /tmp/mouth-proof/vl4/${n}_13.3/vince_${t}_cam_laugh.png /tmp/mouth-proof/vl4/${n}mask_13.3/vince_${t}_cam_laugh.png "$n $t"; fi
done
