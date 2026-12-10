#!/bin/bash
. /tmp/gen/wr/laneN.lib.sh
until [ -f $W/n.lane2.done ]; do sleep 3; done
while IFS= read -r f; do row "$f" two; done < $W/n.q2.txt
touch $W/n.laneQ2.done
