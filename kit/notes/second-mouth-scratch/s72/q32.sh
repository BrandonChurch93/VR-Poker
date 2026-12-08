#!/bin/bash
# SCRATCH q32.sh <names...>: as q31.sh, with config/showcase.json laid with the faces' b0fb0ddf's two values (headShare 0.8, yaw 10) -> /tmp/slit/pg_<name>R08.log
until [ -s /tmp/s72/q31.done ]; do sleep 2; done
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/q32.done; exec > /tmp/s72/q32.out 2>&1
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}R08.log tests/world.donnie.mouthpage -t rough; echo "$n $(cat /tmp/slit/pg_${n}R08.log.done)"; done
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s72/q32.done
