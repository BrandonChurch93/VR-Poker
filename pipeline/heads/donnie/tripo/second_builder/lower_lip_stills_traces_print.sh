#!/bin/bash
# lower_lip_stills_traces_print.sh (B4767; ONE queue job, read-only): the standing pair's lower lip by parts.
#   1. four stills with the light's mouth box off (film, rough; the laugh, at rest) by stills_mouth_box_off_by_jobs.sh;
#   2. four traces of the lit stills' lower lip (trace_box.py) for the head's own picture's colours there (flat colour);
#   3. lower_lip_lum_by_y.py on the copy of F3 (a copy in /tmp, never the approved file), the lit stills and the box-off stills.
# The standing fitted files: /dev/shm/f/w7.n.film.glb (2da45963), /dev/shm/f/w7.n.rough.glb (6d6ee6fb). Nothing is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; O=/tmp/rr/lip; G=/dev/shm/g; C=642,443,962,661; mkdir -p $O $G
bash $D/second_builder/stills_mouth_box_off_by_jobs.sh $D/second_builder/lower_lip_mouth_box_off_stills_gl.jobs.txt $W 4643
cd $D || exit 1
for t in film rough; do
  python3 -B trace_box.py --still $W/w7F.$t.laugh.png --glb /dev/shm/f/w7.n.$t.glb --box 782,593,821,634 --out $O/w7.$t.laugh.json > $O/w7.$t.laugh.log 2>&1
  python3 -B trace_box.py --still $W/w7F.$t.rest.png --glb /dev/shm/f/w7.n.$t.glb --box 782,540,821,584 --out $O/w7.$t.rest.json > $O/w7.$t.rest.log 2>&1
done
python3 -B second_builder/lower_lip_lum_by_y.py --pic copyOfF3=/tmp/ap/F3.png,1640,440,1960,658 \
  --pic filmLaughLit=$W/w7F.film.laugh.png,$C --pic roughLaughLit=$W/w7F.rough.laugh.png,$C --pic filmLaughBoxOff=$W/boxoff.film.laugh.png,$C --pic roughLaughBoxOff=$W/boxoff.rough.laugh.png,$C \
  --rest filmRestLit=$W/w7F.film.rest.png,$C,filmLaughLit --rest roughRestLit=$W/w7F.rough.rest.png,$C,roughLaughLit --rest filmRestBoxOff=$W/boxoff.film.rest.png,$C,filmLaughLit --rest roughRestBoxOff=$W/boxoff.rough.rest.png,$C,roughLaughLit \
  --flat filmLaughLit=$O/w7.film.laugh.json --flat roughLaughLit=$O/w7.rough.laugh.json --flat filmRestLit=$O/w7.film.rest.json --flat roughRestLit=$O/w7.rough.rest.json \
  --says "B4767: the standing pair (film ecafd11e fitted 2da45963, rough 0ede6f9a fitted 6d6ee6fb), gl, setCamera 26.3 from the seat; the copy's cut and the stills' cut are the second mouth's (1640,440-1960,658 and 642,443-962,661)" \
  --out $G/lower_lip_lum_by_y.json > $O/print.txt 2>&1; echo "reader exit $?" >> $O/print.txt
rm -rf __pycache__ second_builder/__pycache__
