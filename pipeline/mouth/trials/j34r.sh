#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# j34r.sh <lot> <tier> <fit json> <piece dir or -> [plain]: one lot of Sal on the reconciled pair of 402ebbc50 (/tmp/sal402; B2364 (7)), one tier: fit, the plain
# stills of the laugh and the widest speech from the front (13.3 degrees upright) and the seat (26.3), and, unless the fifth word is "plain", the part mask, the
# mask with no tongue and the rows. Fits in /tmp/sal402f/<lot>, stills in /tmp/mouth-proof/sal402/tongue/<lot>. Run through slot.sh.
n=$1; t=$2; fj=$3; pd=$4; only=$5; W=/home/user/workspace/VR-Poker; export SALD=/tmp/sal402f SALO=/tmp/mouth-proof/sal402/tongue; o=$SALD/$n; T=$SALO; mkdir -p $o
if [ ! -f $o/sal-head.$t.glb ]; then
  (cd $W && python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in /tmp/sal402/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from 402ebbc50 --fit $fj $([ "$pd" = - ] || echo --piece $pd/piece.$t.npz) > $o/fit.$t.log 2>&1) || { echo "$n FAILED fit $t"; tail -n 3 $o/fit.$t.log | cut -c1-300; exit 1; }
fi
echo "$n $t blob $(git -C $W hash-object $o/sal-head.$t.glb | cut -c1-8) from /tmp/sal402/sal-head.$t.glb blob $(git -C $W hash-object /tmp/sal402/sal-head.$t.glb | cut -c1-8)"
python3 -c "
import json; r=json.load(open('$o/sal.$t.json')); print('$n $t throughTheFlesh', sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)), 'points over', len(r['throughTheFlesh']), 'faces; hollowShade', json.dumps(r.get('hollowShade')), 'after', json.dumps(r.get('after'))[:230])"
/tmp/mi/guard.sh || exit 1
if [ "$only" = plain ]; then NOMASK=1 /tmp/mi/ttrial.sh $n $t speechWidest laugh
else
  /tmp/mi/ttrial.sh $n $t speechWidest laugh; /tmp/mi/tnot.sh $n $t speechWidest
  for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/tstraight.py $T/$n $t $v $f; python3 /tmp/mi/tover.py $T/$n $t $v $f; python3 /tmp/mi/trow3.py $T/$n $t $v $f; python3 /tmp/mi/rootrow.py $T/$n $t $v $f | grep HOLLOWROW; done; done
  for v in front seat; do python3 /tmp/mi/teethstep.py $T/$n $t $v speechWidest; done
fi
echo d > /tmp/mi/j34.$n.$t.done
