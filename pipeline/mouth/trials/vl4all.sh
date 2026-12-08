#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vl4all.sh <tiers...>: the four kinds of B3159 (5) at 13.3 and 26.3 degrees on the tiers named, one draw at a time (slot.sh); a still that stands is not drawn again.
TIERS="$@"; for t in $TIERS; do for fov in 13.3 26.3; do
  for k in "base /tmp/vin85/vince-head.$t.glb 0" "paint /tmp/vin85/VT34/vince-head.$t.glb 0" "light /tmp/vin85/vince-head.$t.glb 1" "both /tmp/vin85/VT34/vince-head.$t.glb 1"; do set -- $k
    [ -s /tmp/mouth-proof/vl4/${1}_$fov/vince_${t}_cam_laugh.png ] || /tmp/mi/slot.sh /tmp/mi/vl4.sh $t $2 $1 $3 $fov | rg -v "guard ok"
  done; done; done
