#!/bin/bash
# SCRATCH q36.sh <lay dir or -> <suffix> <names...>: the page's rows on rough at 769825d7 with the named folder's files laid over the tree (- for none), each trial head by DONNIE_MOUTHPAGE_ROUGH -> /tmp/slit/pg_<name>R<suffix>.log
LAY=$1; SUF=$2; shift 2; C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/q36.done; exec >> /tmp/s72/q36.out 2>&1
rm -rf /tmp/lay; [ "$LAY" != - ] && cp -r $LAY /tmp/lay
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}R$SUF.log tests/world.donnie.mouthpage -t rough; echo "$n $SUF $(cat /tmp/slit/pg_${n}R$SUF.log.done)"; done
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s72/q36.done
