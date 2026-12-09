#!/bin/bash
# stills_lights_changed_by_jobs.sh JOBS SDIR PORT : stills_by_jobs.sh with ring_still_lights_changed.mjs in ring_still.mjs's place: from the
# seat, the look held on the player; one still a line of JOBS:
#   name|tier|head file|drawer (gl or ss)|fov|face's name|face's shapes as JSON|lights off (names, commas; may be empty)|noshadows or empty
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; M=${TOOL:-$D/second_builder/ring_still_lights_changed.mjs}; R=${ROOT:-/tmp/w/j2}; J=$1; S=$2; P=${3:-4643}; mkdir -p $S
while IFS='|' read -r n t h d fov face shapes off nos; do [ -z "$n" ] && continue; X=(); [ -n "$face" ] && X=(--face "$face" --shapes "$shapes"); [ -n "$off" ] && X+=(--lights-off "$off"); [ "$nos" = noshadows ] && X+=(--no-shadows)
  xvfb-run -a node $M --root $R --tier $t --head $h --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov "${X[@]}" --drawer $d --port $P --out $S/$n.png > $S/$n.log 2>&1 < /dev/null
  echo "$n exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt
done < $J
echo "stills done" >> $S/done.txt
