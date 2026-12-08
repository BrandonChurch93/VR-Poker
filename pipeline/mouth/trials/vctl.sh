#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vctl.sh: Vince's film control for the probe (B2364 (5)): the probe's shell on film (/tmp/vin85/WNf/b/probe.geo.glb), faceLeft34, the widest speech, with the
# mouth's piece given no area (pieceout.py, first piece row 38937 by firstrow.py), drawn as the film probe still was (trace30.mjs, 24524 points); the green px
# are counted beside the film probe still's own. Run through slot.sh.
D=/tmp/vin85/WNf/b; O=/tmp/mouth-proof/vin85/WNf/pout; mkdir -p $O
python3 /tmp/mi/pieceout.py $D/probe.geo.glb $D/pout.glb 38937 | cut -c1-200
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier film --view faceLeft34 --serve $D/pout.glb --points 24524 --out $O --as aaWidestprobe --faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768 > $O/log.txt 2>&1) || echo "FAILED film control"
rm -f $D/pout.glb
python3 /tmp/mi/probepx.py $O/vince_film_faceLeft34_aaWidestprobe.png | cut -c1-300 | head -n 4
python3 /tmp/mi/probepx.py /tmp/mouth-proof/vin85/WNf/ptrace/vince_film_faceLeft34_aaWidestprobe.png | cut -c1-300 | head -n 4
echo d > /tmp/mi/vctl.done
