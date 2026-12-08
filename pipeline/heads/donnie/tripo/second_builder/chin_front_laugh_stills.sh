#!/bin/bash
# chin_front_laugh_stills.sh: the laugh's peak drawn from IN FRONT of the head, as F3 is, to print by parts how much of the
# chin's depth over the mouth's width (chin_depth_and_dark_band.py) is the seat's side view. A print; no row reads these.
# The seat sees the head turned: the node donnie_head's forward axis in the room is (-0.8601, 0.0042, 0.5101) (the record of
# film.laugh.png), the seat's line of sight to its aim is (-0.6774, 0, 0.7356) on the floor: 16.7 degrees apart.
# In front: the same aim (0.827, 1.26, 0), the same height (1.25), the same distance on the floor (1.2208 m), the line of
# sight along the head's forward axis: place = aim + 1.2208 x (-0.8601, 0.5101) on the floor = (-0.2230, 1.25, 0.6227).
# The look stays held on the SEAT (0, 1.25, 0.898): the head turns part of the way to where he looks, so with the look held on
# the camera in front (the first draw, 7:55 AM, Dec 8) the node's forward axis went to (-0.9487, 0.0039, 0.3163), 12.2 degrees
# off the line of sight, and that still was not from in front. With the look on the seat the head stands as in the seat's
# still. Stills to $S/<tier>.laugh.front0.png. Scratch tree /tmp/w/j2, the tier's own head file of this folder.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; S=/dev/shm/rr3/chp; mkdir -p $S
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1.0,"mouthSmileRight":1.0,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1.0,"mouthLowerDownRight":1.0,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
for t in film rough; do
  xvfb-run -a node $D/ring_still.mjs --root $R --tier $t --head $D/donnie-head.$t.glb --place -0.2230,1.25,0.6227 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --face laughPeakA62f --shapes "$LAUGH" --drawer gl --port 4618 --out $S/$t.laugh.front0.png > $S/$t.laugh.front0.log 2>&1 < /dev/null
  echo "$t.laugh.front0 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt
done
