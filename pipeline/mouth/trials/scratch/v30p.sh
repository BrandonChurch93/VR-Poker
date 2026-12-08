#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/v30.done ]; do sleep 3; done
W=/home/user/workspace/VR-Poker/pipeline/mouth
for t in rough film; do for p in 1 2; do python3 $W/paint_parts.py --glb /tmp/vin30/F/vince-head.$t.glb --out /tmp/vin30/F/p$p.$t.glb --parts $p --colour 1,0,1; done; done
/tmp/mi/vcell.sh rough /tmp/vin30/H/p1.rough.glb /tmp/mouth-proof/vin30/H1
/tmp/mi/vcell.sh rough /tmp/vin30/H/p2.rough.glb /tmp/mouth-proof/vin30/H2
/tmp/mi/vcell.sh film /tmp/vin30/H/p1.film.glb /tmp/mouth-proof/vin30/H1f
/tmp/mi/vcell.sh film /tmp/vin30/H/p2.film.glb /tmp/mouth-proof/vin30/H2f
/tmp/mi/vcell.sh rough /tmp/vin30/F/p1.rough.glb /tmp/mouth-proof/vin30/F1
/tmp/mi/vcell.sh rough /tmp/vin30/F/p2.rough.glb /tmp/mouth-proof/vin30/F2
/tmp/mi/vcell.sh film /tmp/vin30/F/p1.film.glb /tmp/mouth-proof/vin30/F1f
/tmp/mi/vcell.sh film /tmp/vin30/F/p2.film.glb /tmp/mouth-proof/vin30/F2f
echo d > /tmp/mi/v30p.done
