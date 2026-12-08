#!/bin/bash
# SCRATCH qd.sh <names...>: the dots' rough rows on the named trial heads /tmp/hd/<name>.rough.glb, one drawing job at a time.
for n in "$@"; do
  ENVV="DONNIE_FARDOTS_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh ea4567a4ee11639372eeca4261fbc2b7ba432d4c /tmp/slit/fd_$n.log tests/world.donnie.fardots -t "rough, tick"
done
echo "QD DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/qd.done
