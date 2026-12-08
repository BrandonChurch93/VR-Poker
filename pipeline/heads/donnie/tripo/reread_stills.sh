#!/bin/bash
# gen.sh CHAIN PORT "name|tier|face|drawer|fov|px" ... : ring_still.mjs from the seat, the look held on the player, the tier's own head file of this folder, in the scratch tree as it stands
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=${ROOT:-/tmp/w/j2}; S=${SDIR:-/tmp/rr/s}; C=$1; P=$2; shift; shift
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1.0,"mouthSmileRight":1.0,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1.0,"mouthLowerDownRight":1.0,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
for job in "$@"; do IFS='|' read n t f d fov px <<< "$job"
  case $f in rest) X=();; laugh) X=(--face laughPeakA62f --shapes "$LAUGH");; widest) X=(--face "widest speech" --shapes '{"viseme_aa":1,"jawOpen":0.749}');; jaw1) X=(--face "jawOpen 1" --shapes '{"jawOpen":1}');; esac
  xvfb-run -a node $D/ring_still.mjs --root $R --tier $t --head ${HEAD:-$D/donnie-head.$t.glb} --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px ${px:-1600,900} --fov ${fov:-26.3} "${X[@]}" --drawer $d --port $P --out $S/$n.png > $S/$n.log 2>&1
  echo "$C $n exit $? $(date -u +%T)" >> /tmp/rr/done.txt
done
echo "chain $C done $(date -u +%T)" >> /tmp/rr/done.txt
