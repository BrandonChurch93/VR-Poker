#!/bin/bash
. /tmp/gen/wr/laneN.lib.sh
until [ -f $W/n.lane1.done ]; do sleep 3; done
while IFS= read -r f; do row "$f" two; done < $W/n.q1.txt
touch $W/n.laneQ1.done
