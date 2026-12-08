#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# j34rows.sh <lot> <tier>: the rows of one lot of Sal on the reconciled pair of 402ebbc50, whose fit and plain stills j34r.sh made: the part mask (tmask.sh), the
# mask with no tongue (tnot.sh, which prints the teeth row), then the straight piece, the tongue's floors, the hollow and the step. Run through slot.sh.
n=$1; t=$2; export SALD=/tmp/sal402f SALO=/tmp/mouth-proof/sal402/tongue; T=$SALO
/tmp/mi/guard.sh || exit 1
/tmp/mi/tmask.sh $n $t speechWidest laugh; /tmp/mi/tnot.sh $n $t speechWidest
for f in laugh speechWidest; do for v in front seat; do python3 /tmp/mi/tstraight.py $T/$n $t $v $f; python3 /tmp/mi/tover.py $T/$n $t $v $f; python3 /tmp/mi/trow3.py $T/$n $t $v $f; python3 /tmp/mi/rootrow.py $T/$n $t $v $f | grep HOLLOWROW; done; done
for v in front seat; do python3 /tmp/mi/teethstep.py $T/$n $t $v speechWidest; done
echo d > /tmp/mi/j34rows.$n.$t.done
