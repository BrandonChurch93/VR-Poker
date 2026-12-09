#!/bin/bash
# print_lip_point_from_the_front.sh STILLSDIR PROOFDIR (B4871: the list's line "the lip's point", a print before any bar): the standing
# pair at the laugh drawn FROM THE FRONT (the camera on the head's own forward line, so the view's turn is taken out), gl, 1600x900,
# setCamera 26.3, then lip_point_off_middle.py on the two stills against the copy of F3. No kind is built; no head file is changed.
# The camera: the eyeballs' middle in this tool's state (0.80525, 1.2924, 0.03177) plus 1.18 m along the head's forward
# (-0.86013, 0.00418, 0.51005) = -0.2097, 1.2973, 0.6336 (1.18 m is the seat's own distance to that middle, by me); the aim = that
# middle less 0.035 in y. The look stays held on the seat (0, 1.25, 0.898), as in every still of this tool.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; P=4643; F=/dev/shm/f; S=$1; G=$2; mkdir -p $S $G; cd $D || exit 1
SH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
for t in film rough; do n=w7F.$t.laugh.front
  xvfb-run -a node $D/ring_still.mjs --root $R --tier $t --head $F/w7.n.$t.glb --place -0.2097,1.2973,0.6336 --aim 0.80525,1.2574,0.03177 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --face laughPeakA62f --shapes "$SH" --drawer gl --port $P --out $S/$n.png > $S/$n.log 2>&1 < /dev/null
  echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
done
python3 -B second_builder/lip_point_off_middle.py --still standingFilmLaughFromTheFront=$S/w7F.film.laugh.front.png --still standingRoughLaughFromTheFront=$S/w7F.rough.laugh.front.png --cell ${3:-580,440,1020,680} --seed ${4:-800,555} --copy /tmp/ap/F3.png \
  --says "the standing pair at the laugh, gl, drawn from the front (the camera on the head's own forward line, 1.18 m, setCamera 26.3): the lip's point off the opening's middle, against the copy of F3" --out $G/lip_point_from_the_front.json > $G/print.txt 2>&1; echo "read exit $?" >> $G/log.txt
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
