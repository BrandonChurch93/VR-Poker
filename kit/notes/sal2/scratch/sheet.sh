#!/bin/bash
# SCRATCH B3975: the sheet's cells: A as it stands, B the paint trial, C the opening widened; both tiers; close and from the seat.
cd /home/user/workspace/vr
O=/tmp/k/thirteen/ctrial/sh
P='{"rough":{"islands":[26,54],"rgb":[0.128,0.087,0.165]},"film":{"islands":[0]}}'
C='{"d":0.03,"y0":0.858,"k":0.6,"yLow":0.836}'
git rev-parse HEAD
for tier in rough film; do
  for cam in close seat; do
    if [ $cam = close ]; then export CAM=close; else unset CAM; fi
    PAINT="$P" node /tmp/k/thirteen/ctrial/draw9.mjs $O/$cam.paint $tier 2>&1 | tail -4; sleep 10
    CUT="$C" node /tmp/k/thirteen/ctrial/draw9.mjs $O/$cam.cut $tier 2>&1 | tail -4; sleep 10
  done
done
echo DONE $(TZ=America/Boise date '+%-I:%M:%S %p')
