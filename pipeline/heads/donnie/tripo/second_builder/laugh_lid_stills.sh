#!/bin/bash
# laugh_lid_stills.sh TIER [DRAWER]: the still the laugh's-peak lid rows read (B2892 (2), B2902 (1)): ring_still.mjs from the seat, the
# look held on the player, 26.3, 1280 x 720, laughPeakA62f, the head file of this folder, on the page tree /tmp/w/j2; drawer gl (the
# row's keys 26.3 and 13.3) unless the second word says ss. Then held_px_trace.py over both eyes' boxes and lid_edge_whose.py.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; TIER=${1:-rough}; DR=${2:-gl}; R=/dev/shm/rr3/laugh; mkdir -p $R; cd $T || exit 1; O=$R/n26.$TIER.laugh.$DR
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
echo "start $TIER $DR $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) skip-worktree $(git -C /tmp/w/j2 ls-files -v | grep -c '^S')" >> $R/log.txt
xvfb-run -a node ring_still.mjs --root /tmp/w/j2 --tier $TIER --head $T/donnie-head.$TIER.glb --out $O.png --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --look 0,1.25,0.898 --px 1280,720 --face laughPeakA62f --shapes "$LAUGH" --drawer $DR --port 4633 > $O.log 2>&1 < /dev/null; echo "still exit $?" >> $R/log.txt
PX=$(python3 -c "print(';'.join('%d,%d'%(x,y) for (x0,y0,x1,y1) in ((556,298,612,336),(668,296,732,334)) for x in range(x0,x1+1) for y in range(y0,y1+1)))")
python3 -B held_px_trace.py --still $O.png --glb $T/donnie-head.$TIER.glb --px "$PX" --out $O.trace.json > $O.trace.log 2>&1; echo "trace exit $?" >> $R/log.txt
for b in eyeball_R eyeball_L; do python3 -B lid_edge_whose.py --trace $O.trace.json --ball $b --out $O.whose.$b.json > $O.whose.$b.log 2>&1; done; rm -rf $T/__pycache__; echo "done $TIER $DR" >> $R/log.txt
