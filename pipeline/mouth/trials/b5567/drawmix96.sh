#!/bin/bash
# drawmix96.sh (B5567 (2), third read: drawlit94c.sh with ONE thing changed: in `wide` the mix baked into the rest place is the file given as the 6th word, not the widest speech; the still keeps the name aaWidest). Was: drawlit94c.sh (B5370 (6), the sheet's close cells; drawlit93.sh with ONE thing changed: the camera's upright angle is the 5th word, the eye and the aim as they were): b5266/drawlit.sh with the draw run under guard.sh alone (no slot.sh: it writes two lock files under /tmp, and root is not written to).
# drawlit.sh <label> <tier> <head.glb> <laugh|wide>: the lead's B5266 (4): ONE draw of the page's lit still of Vince from seat1's camera at 1280 x 720 (the
# head's builder's camera and his draw3.sh's flags: proofb29.mjs of scratch/vince_head_second-tools d42f18f6, --views cam --cam 0,1.25,0.898,-0.859,1.23,0,${5:?fov}
# --w 1280 --h 720 --preset hand.before-draw), in the scratch clone /dev/shm/c79 (the joiner's unread top d3a519d4), the head file given in the head's place.
#   laugh: --faces laugh --line C6.21 (the laugh's peak, tick 60, as the page lays it)
#   wide:  the widest speech (viseme_aa 1, jawOpen 0.749: pipeline/mouth/trials/b5160/vince.aaWidest.json) baked into the head's rest place by bake.py and
#          served in the head's place with the game left at rest (b4482/vbake.sh's way); the baked file is in /dev/shm and removed after.
# Everything in /dev/shm: stills, the site's frozen copy (c79/out/work/site), TMPDIR. Stops under 900 MB in /dev/shm or under 250 MB on root.
l=$1; t=$2; g=$3; m=$4; O=/dev/shm/mi/lit/$l; W=/home/user/workspace/VR-Poker; mkdir -p $O; export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR
R=$(df -m / | awk 'NR==2{print $4}'); S=$(df -m /dev/shm | awk 'NR==2{print $4}'); echo "$l $t $m before: root $R MB, /dev/shm $S MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p'); head $(sha256sum $g | cut -c1-12)"
if [ "$S" -lt 900 ] || [ "$R" -lt 250 ]; then echo "under 900 MB in /dev/shm or under 250 MB on root: no draw"; exit 1; fi
C="--man Vince --tiers $t --views cam --cam 0,1.25,0.898,-0.859,1.23,0,${5:?fov} --w 1280 --h 720 --preset hand.before-draw --out $O"; t0=$(date +%s)
if [ $m = laugh ]; then
  bash -c "/tmp/mi/guard.sh && cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs $C --faces laugh --line C6.21 --head $g > $O/log.$t.$m.txt 2>&1 || echo FAILED draw $l $t $m"
else
  python3 $W/pipeline/mouth/bake.py --man vince --glb $g --mix "$(cat ${6:?mix json})" --out /dev/shm/mi/lit/bake.$l.$t.glb > $O/bake.$t.note 2>&1 || { echo "FAILED bake $l $t: $(tail -1 $O/bake.$t.note | cut -c1-200)"; exit 1; }
  bash -c "/tmp/mi/guard.sh && cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs $C --serve /dev/shm/mi/lit/bake.$l.$t.glb --as aaWidest --line C6.21 > $O/log.$t.$m.txt 2>&1 || echo FAILED draw $l $t $m"
  rm -f /dev/shm/mi/lit/bake.$l.$t.glb
fi
echo "$l $t $m: $(( $(date +%s) - t0 )) s; $(grep -v WARN $O/log.$t.$m.txt | grep . | tail -2 | cut -c1-160 | tr '\n' ' ')"; ls -l $O | awk 'NR>1{print $5,$9}' | tr '\n' ';'; echo
echo "$l $t $m after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p')"
