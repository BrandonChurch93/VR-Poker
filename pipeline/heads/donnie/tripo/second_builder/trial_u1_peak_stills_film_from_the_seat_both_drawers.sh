#!/bin/bash
# trial_u1_peak_stills_film_from_the_seat_both_drawers.sh: B5557 (3), row 1, bar U5 (a count, no bar): the standing film and the
# scratch trial u1 drawn at the laugh's peak (laughPeakA62f) from the seat, the look held, 1600 x 900 at 26.3, on gl and on ss, by
# ring_still.mjs on the page /tmp/w/j2 (four stills, one at a time), into /dev/shm/g/u1/st. Then the px that differ between the
# two heads on each drawer, by stills_px_differing_where_and_joined.py with no box to speak of (px 0,0) and --over 0: every px
# that differs at all. It lays nothing into the folder and changes no row. It judges nothing.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/g/u1/st; ST=$T/donnie-head.film.glb; U1=/dev/shm/t/u1.film.glb; mkdir -p $R; cd $T || exit 1
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
free() { df -m $1 | awk 'NR>1{print $4}'; }
[ $(free /dev/shm) -ge 300 ] && [ $(free /) -ge 2000 ] || { echo "too little room: /dev/shm $(free /dev/shm) MB, / $(free /) MB; nothing drawn" > $R/log.txt; exit 1; }
echo "start standing $(sha256sum $ST | cut -c1-8) u1 $(sha256sum $U1 | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) tree differ $(git -C $T status --short | wc -l)" > $R/log.txt
for d in gl ss; do for n in standing:$ST u1:$U1; do O=$R/${n%%:*}.film.laugh.$d.png
  xvfb-run -a node ring_still.mjs --root /tmp/w/j2 --tier film --head ${n#*:} --out $O --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --look 0,1.25,0.898 --px 1600,900 --face laughPeakA62f --shapes "$LAUGH" --drawer $d --port 4636 > $O.log 2>&1 < /dev/null; echo "$(basename $O) exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt
done; done
python3 -B second_builder/stills_px_differing_where_and_joined.py --pair gl=$R/standing.film.laugh.gl.png,$R/u1.film.laugh.gl.png,0,0,0,0 --pair ss=$R/standing.film.laugh.ss.png,$R/u1.film.laugh.ss.png,0,0,0,0 --over 0 --says "B5557 (3), row 1, U5: the standing film against the scratch trial u1 at the laugh's peak from the seat, every px that differs at all; a count, no bar of this row's (the tool's own bars are B4742's and are not this read's)" --out $R/u1.px_differing_at_the_peak.json > $R/px.log 2>&1; echo "px exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt
rm -rf $T/__pycache__ $T/second_builder/__pycache__; echo "done" >> $R/log.txt
