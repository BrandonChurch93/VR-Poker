#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fardots2.sh <name> <Man> <his rough head .glb> [x,y]: the fourth still of fardots.sh's set: the part mask's head with the piece's triangles made empty
# (no_piece.py, then maskhead.py), same far frame. With it fardots.py finds where the piece shows in flat colours (mask against nomask), so that a change of
# light on the skin when the piece is taken out (seen 6:22 AM MT: single px 25 apart) is not counted as the piece. Still /tmp/mouth-proof/fardots/<name>/nomask/.
n=$1; M=$2; H=$3; AT=${4:-640,400}; O=/tmp/mouth-proof/fardots/$n; mkdir -p $O /tmp/fardots
(cd /home/user/workspace/VR-Poker/pipeline/mouth && python3 no_piece.py $H /tmp/fardots/$n.np.glb > /tmp/fardots/$n.np.note 2>&1) || echo "FAILED nopiece $n"
python3 /tmp/mi/maskhead.py /tmp/fardots/$n.np.glb /tmp/fardots/$n.nomask.glb > /tmp/fardots/$n.nomask.note 2>&1 || echo "FAILED mask $n"
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt26 && node pipeline/mouth/far_frame_man.mjs --man $M --tier ${FARTIER:-rough} --head /tmp/fardots/$n.nomask.glb --seed 2 --tick ${FARTICK:-3998} --preset night.open --w 1280 --h 720 --from ${FARFROM:-0,1.25,0.898} --at $AT --fovs 13.3 --out $O/nomask > $O/log.nomask.txt 2>&1 || echo FAILED fardots2 $n"
rm -f /tmp/fardots/$n.np.glb /tmp/fardots/$n.nomask.glb
echo d > /tmp/mi/fardots2.$n.done
