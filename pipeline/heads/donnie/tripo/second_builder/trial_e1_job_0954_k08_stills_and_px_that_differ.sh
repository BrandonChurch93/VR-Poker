#!/bin/bash
# trial e1 at k 0.8 (scratch, not placed): the laugh's peak from the seat on gl at 26.3 and at 70, the raw standing film and the
# raw trial film on the page tree /tmp/w/j2 (where the lids' rows are read); then the px that differ by more than 8, where and
# joined (the whole still: the box left out is one px). Draws and reads; changes no tree and no head file.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; E=/dev/shm/e1; W=$E/st
FA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
: > $E/st.jobs.txt
for f in 26.3 70; do for h in std:/dev/shm/t/w7.film.glb k08:$E/e1_k08.film.glb; do echo "e1.${h%%:*}.film.laugh.$f|film|${h#*:}|gl|$f|laughPeakA62f|$FA" >> $E/st.jobs.txt; done; done
echo "j2 $(git -C /tmp/w/j2 rev-parse --short=8 HEAD) differs $(git -C /tmp/w/j2 status --short | wc -l); free $(df -m / | awk 'NR==2{print $4}') MB" > $E/st.log.txt
rm -f $W/done.txt; bash $S/stills_by_jobs_2.sh $E/st.jobs.txt $W 4643; cat $W/done.txt >> $E/st.log.txt
cd $D && python3 -B $S/stills_px_differing_where_and_joined.py --pair at_26.3=$W/e1.std.film.laugh.26.3.png,$W/e1.k08.film.laugh.26.3.png,0,0,0,0 --pair at_70=$W/e1.std.film.laugh.70.png,$W/e1.k08.film.laugh.70.png,0,0,0,0 --says "trial e1 at k 0.8 against the standing film, the laugh's peak from the seat, gl; scratch, not placed" --out $E/trial_e1_k08_stills_px_differing_from_the_standing_film_laugh_gl.json > $E/st.diff.txt 2>&1; echo "diff exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $E/st.log.txt
rm -rf $D/__pycache__ $S/__pycache__
