#!/bin/bash
# st.sh JOBS SDIR PORT : ring_still.mjs from the seat, the look held on the player, one still a line of JOBS:
#   name|tier|head file|drawer (gl or ss)|fov|face's name|face's shapes as JSON   (the last two empty: at rest)
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=${ROOT:-/tmp/w/j2}; J=$1; S=$2; P=${3:-4641}; mkdir -p $S
while IFS='|' read -r n t h d fov face shapes; do [ -z "$n" ] && continue; X=(); [ -n "$face" ] && X=(--face "$face" --shapes "$shapes")
  xvfb-run -a node $D/ring_still.mjs --root $R --tier $t --head $h --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov "${X[@]}" --drawer $d --port $P --out $S/$n.png > $S/$n.log 2>&1 < /dev/null
  echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt
done < $J
echo "stills done" >> $S/done.txt
