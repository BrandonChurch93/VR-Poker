#!/bin/bash
# tmrow.sh <lot> <tier>: the part mask of the laugh alone for a lot whose plain stills stand (tmask.sh), then ttongue.py, front and seat. Run through slot.sh.
n=$1; t=$2; export SALD=/tmp/sal402f SALO=/tmp/mouth-proof/sal402/tongue
[ -f $SALO/$n/sal_${t}_front_laughmask.png ] || /tmp/mi/tmask.sh $n $t laugh
for v in front seat; do python3 /tmp/mi/ttongue.py $SALO/$n $t $v laugh; done
echo d > /tmp/mi/tmrow.$n.$t.done
