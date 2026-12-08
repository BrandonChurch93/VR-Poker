#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# tt.sh <lot> <tier> <fit json>: a tongueDown trial of Sal on P12's piece (/tmp/pieceR) and the pair of 402ebbc50 (B2396 (3), (4)): the fit and the plain
# stills (j34r.sh), the part mask of the laugh (tmask.sh), then the tongue's top against the hollow (ttongue.py), front and seat. Run through slot.sh.
n=$1; t=$2; fj=$3; export SALD=/tmp/sal402f SALO=/tmp/mouth-proof/sal402/tongue
/tmp/mi/j34r.sh $n $t $fj /tmp/pieceR plain || exit 1
[ -f $SALD/$n/sal-head.$t.glb ] || exit 1
python3 -c "
import json; r=json.load(open('$SALD/$n/sal.$t.json')); print('$n $t tongueDown', json.dumps(r.get('tongueDown')))"
/tmp/mi/tmask.sh $n $t laugh
for v in front seat; do python3 /tmp/mi/ttongue.py $SALO/$n $t $v laugh; done
echo d > /tmp/mi/tt.$n.$t.done
