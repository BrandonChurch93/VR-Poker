#!/bin/bash
# stills_by_jobs_2.sh JOBS SDIR PORT: stills_by_jobs.sh with the still's tool chosen by TOOL in the environment (a new file, since
# queued jobs read the first). One still a line of JOBS, from the seat, the look held on the player:
#   name|tier|head file|drawer (gl or ss)|fov|face's name|face's shapes as JSON   (the last two empty: at rest)
# ROOT is the page tree (default /tmp/w/j2); TOOL the still's tool (default ring_still.mjs; for a tree whose rough tier never
# names the root at the first hook: second_builder/ring_still_root_named_at_every_hook.mjs).
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=${ROOT:-/tmp/w/j2}; T=${TOOL:-$D/ring_still.mjs}; J=$1; S=$2; P=${3:-4641}; mkdir -p $S
while IFS='|' read -r n t h d fov face shapes; do [ -z "$n" ] && continue; X=(); [ -n "$face" ] && X=(--face "$face" --shapes "$shapes")
  xvfb-run -a node $T --root $R --tier $t --head $h --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov "${X[@]}" --drawer $d --port $P --out $S/$n.png > $S/$n.log 2>&1 < /dev/null
  echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt
done < $J
echo "stills done" >> $S/done.txt
