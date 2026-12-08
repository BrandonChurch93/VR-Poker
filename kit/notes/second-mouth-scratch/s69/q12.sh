#!/bin/bash
# SCRATCH q12.sh names...: q9 (build with the mixed piece, GL stills, page rows by the paint outline) then q11 (page rows by the node outline)
rm -f /tmp/s69/q12.done; bash /tmp/s69/q9.sh "$@"; bash /tmp/s69/q11.sh "$@"; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q12.done
