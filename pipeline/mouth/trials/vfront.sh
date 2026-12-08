#!/bin/bash
# vfront.sh <kind> [tiers] [fovs]: B3428 (1): a kind of Vince drawn plain from his face's front: the seat's eye turned 16.3 degrees about the aim toward his left
# (0.2188, 1.25, 0.6298; the seat's height and distance; viewang.py's angle at rest), on the light's tree /tmp/wtL (f214057cc), his switch off. Stills in
# /tmp/mouth-proof/vl4/<kind>F_<fov>/ (the name with an F, so that vlsheet.py lays them as a kind of their own). One draw at a time through slot.sh.
n=$1; TIERS=${2:-rough film}; FOVS=${3:-13.3 26.3}
for t in $TIERS; do for f in $FOVS; do VLEYE=0.2188,1.25,0.6298 /tmp/mi/slot.sh /tmp/mi/vl4.sh $t /tmp/vin85/$n/vince-head.$t.glb ${n}F 0 $f | rg -v "guard ok"; done; done
