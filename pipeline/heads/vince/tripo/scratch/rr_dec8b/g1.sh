#!/usr/bin/env bash
# g1.sh <name>: the gate alone (gate4.sh) on the pair /dev/shm/vh/pairs/<name>; flag /tmp/vh/rr/<name>.done. Nothing may run beside it.
R=/tmp/vh/rr; N=$1; rm -f $R/$N.done; bash $R/gate4.sh $N /dev/shm/vh/pairs/$N > $R/gate4.$N.out 2>&1; date -u +%H:%M:%S > $R/gate4.$N.t1; touch $R/$N.done
