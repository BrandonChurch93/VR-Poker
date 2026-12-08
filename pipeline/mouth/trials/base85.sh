#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# base85.sh: the laugh's still on b29's view of Vince's pair of 85191cf93 as it stands in the game (no fit of mine on it), plain and mask, both tiers; then openread.py.
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/vince-head.$t.glb base85 | rg -v "guard ok"
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/base85m/vince-head.$t.glb base85mask | rg -v "guard ok"
  python3 /tmp/mi/openread.py "base85 $t" /tmp/mouth-proof/vb29/base85/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/base85mask/vince_${t}_cam_laugh.png | rg "inside|part 3\):|part 4\):|part 5\):"
done
