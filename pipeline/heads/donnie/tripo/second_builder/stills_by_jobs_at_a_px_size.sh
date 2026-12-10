#!/bin/bash
# stills_by_jobs_at_a_px_size.sh JOBS SDIR PORT W,H : stills_by_jobs.sh's own draw (ring_still.mjs from the seat, the look held on the
# player, one still a line of JOBS) with the still's size handed in, for B5719 (2): the same still at 1600,900 and at 3200,1800.
#   name|tier|head file|drawer (gl or ss)|fov|face's name|face's shapes as JSON   (the last two empty: at rest)
# The still's name takes the size: SDIR/name.WxH.png. No file of the tree is changed; no head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=${ROOT:-/tmp/w/j2}; J=$1; S=$2; P=${3:-4641}; PX=${4:-1600,900}; mkdir -p $S
while IFS='|' read -r n t h d fov face shapes; do [ -z "$n" ] && continue; X=(); [ -n "$face" ] && X=(--face "$face" --shapes "$shapes"); m=$n.${PX/,/x}
  xvfb-run -a node $D/ring_still.mjs --root $R --tier $t --head $h --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px $PX --fov $fov "${X[@]}" --drawer $d --port $P --out $S/$m.png > $S/$m.log 2>&1 < /dev/null
  echo "$m exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt
done < $J
echo "stills done" >> $S/done.txt
