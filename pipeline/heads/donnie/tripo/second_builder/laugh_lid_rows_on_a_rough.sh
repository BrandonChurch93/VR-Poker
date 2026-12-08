#!/bin/bash
# laugh_lid_rows_on_a_rough.sh NAME ROUGH.glb: the readings the laugh's-peak lid rows read (B2892 (2), B2902 (1)) made on a rough head
# file under /dev/shm (a trial, never a head file of the repo): pupil_mark.py's whole-ball counting copy, then ring_still.mjs from the
# seat, the look held, laughPeakA62f, 1280 x 720, at 26.3 and 13.3 on gl and ss, the file and its copy (8 stills), then lid_edge.py
# --step 1.3 on the four pairs. It lays nothing into lid_edge_at_the_laugh_on_the_page.json and changes no row.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; N=$1; H=$2; R=/dev/shm/rr3/laughrows/$N; mkdir -p $R; cd $T || exit 1
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
echo "start $N $(sha256sum $H | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) skip-worktree $(git -C /tmp/w/j2 ls-files -v | grep -c '^S')" >> $R/log.txt
python3 -B pupil_mark.py mark --glb $H --out $R/wb.glb --whole-ball --pupil magenta --marks-as-in /dev/shm/x/205d.rough.glb --report $R/wb.json > $R/mark.log 2>&1; echo "mark exit $?" >> $R/log.txt
for d in gl ss; do for fov in 26.3 13.3; do for n in n:$H wb:$R/wb.glb; do s=; [ $d = ss ] && s=ss; O=$R/${n%%:*}${fov%%.*}$s.png
  xvfb-run -a node ring_still.mjs --root /tmp/w/j2 --tier rough --head ${n#*:} --out $O --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov $fov --look 0,1.25,0.898 --px 1280,720 --face laughPeakA62f --shapes "$LAUGH" --drawer $d --port 4634 > $O.log 2>&1 < /dev/null; echo "$(basename $O) exit $?" >> $R/log.txt
done; python3 -B lid_edge.py $R/n${fov%%.*}$s.png $R/wb${fov%%.*}$s.png --mark-report $R/wb.json --step 1.3 --report "$R/lidlaugh.$fov$s.json" > "$R/lidlaugh.$fov$s.log" 2>&1; echo "lid_edge $fov $d exit $?" >> $R/log.txt; done; done
rm -rf $T/__pycache__; echo "done $N" >> $R/log.txt
