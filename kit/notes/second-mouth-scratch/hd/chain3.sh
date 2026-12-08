#!/bin/bash
cd /tmp/hd
for t in rough film; do for k in ub1 ub1A ub1U ub1G uw5P h71 h71P; do bash still.sh /tmp/hd/stS $k $t laugh 2>&1 | tail -1 | cut -c1-100; done; done
TZ=America/Boise date '+%-I:%M:%S %p'; echo ALLDONE
