#!/bin/bash
# SCRATCH qc.sh: the dots' rough rows on the chin trials c1 then c2, one drawing job at a time.
for n in c1 c2; do
  ENVV="DONNIE_FARDOTS_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh ea4567a4ee11639372eeca4261fbc2b7ba432d4c /tmp/slit/fd_$n.log tests/world.donnie.fardots -t "rough, tick"
done
echo "QC DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/qc.done
