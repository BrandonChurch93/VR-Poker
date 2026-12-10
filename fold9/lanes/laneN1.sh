#!/bin/bash
. /tmp/gen/wr/laneN.lib.sh
S=$(date +%s); npx tsc --noEmit > $W/n.tsc.out 2>&1; echo "NARROW tsc exit $? lines $(wc -l < $W/n.tsc.out) $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
row men.foldcardvince.test.ts two
probe discard_a zz_discard.test.ts 3,2
probe discardd_a zz_discardd.test.ts 3,2
touch $W/n.lane1.done
