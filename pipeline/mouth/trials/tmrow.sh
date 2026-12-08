#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# tmrow.sh <lot> <tier>: the part mask of the laugh alone for a lot whose plain stills stand (tmask.sh), then ttongue.py, front and seat. Run through slot.sh.
n=$1; t=$2; export SALD=/tmp/sal402f SALO=/tmp/mouth-proof/sal402/tongue
[ -f $SALO/$n/sal_${t}_front_laughmask.png ] || /tmp/mi/tmask.sh $n $t laugh
for v in front seat; do python3 /tmp/mi/ttongue.py $SALO/$n $t $v laugh; done
echo d > /tmp/mi/tmrow.$n.$t.done
