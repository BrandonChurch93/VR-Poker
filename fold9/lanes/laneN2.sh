#!/bin/bash
. /tmp/gen/wr/laneN.lib.sh
probe foldgo zz_foldgo.test.ts 3,2,1987
probe foldd zz_foldd.test.ts 3,2,1987
probe discard_b zz_discard.test.ts 1987
probe discardd_b zz_discardd.test.ts 1987
touch $W/n.lane2.done
