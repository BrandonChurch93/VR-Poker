#!/bin/bash
# SCRATCH q13.sh names...: build with the mixed piece, then the page's rows by the node outline alone (no GL stills)
rm -f /tmp/s69/q13.done; for n in "$@"; do (cd /tmp/don && bash /tmp/don/build5.sh $n /tmp/don/t18/$n.fit.json /tmp/s69/piece.rough_fu.npz); done > /tmp/s69/q13.build 2>&1
bash /tmp/s69/q11.sh "$@"; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q13.done
