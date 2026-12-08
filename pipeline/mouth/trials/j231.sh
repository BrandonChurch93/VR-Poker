#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# j231.sh <lot> <tier> <fit json>: B2434 (4), B2483 (5): one lot of Sal on the pair of 231c197cb (/tmp/sal231, read out of git), one tier: the fit with P12's
# piece (/tmp/pieceR: make_piece.py --tongueRound --tongueGroove), then the plain still and the part mask of the laugh and the widest speech from the front
# (13.3 degrees upright) and the seat (26.3) on the bench (ttrial.sh), then the lower row (lowrow.py) and the same in mm from the file (lowgeo.py).
# FACES, when set, names the faces drawn (default: speechWidest laugh). Fits in /tmp/sal231f/<lot>, stills in /tmp/mouth-proof/sal231/tongue/<lot>. Run through slot.sh.
n=$1; t=$2; fj=$3; W=/home/user/workspace/VR-Poker; export SALD=/tmp/sal231f SALO=/tmp/mouth-proof/sal231/tongue; o=$SALD/$n; T=$SALO; mkdir -p $o
(cd $W && python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in /tmp/sal231/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from 231c197cb --fit $fj --piece /tmp/pieceR/piece.$t.npz > $o/fit.$t.log 2>&1) || { echo "$n FAILED fit $t"; tail -n 3 $o/fit.$t.log | cut -c1-300; exit 1; }
echo "$n $t blob $(git -C $W hash-object $o/sal-head.$t.glb | cut -c1-8) from /tmp/sal231/sal-head.$t.glb blob $(git -C $W hash-object /tmp/sal231/sal-head.$t.glb | cut -c1-8)"
python3 -c "
import json; r=json.load(open('$o/sal.$t.json')); print('$n $t throughTheFlesh', sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)), 'points over', len(r['throughTheFlesh']), 'faces; after', json.dumps(r.get('after'))[:230]); print('$n $t roomMade', json.dumps({k:(v.get('points'),v.get('farthestMm'),v.get('into')) for k,v in r['roomMade'].items() if 'jaw' in k.lower() or 'laugh' in k or 'smile' in k.lower()})[:900])"
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n $t ${FACES:-speechWidest laugh}
for v in seat front; do python3 /tmp/mi/lowrow.py $T/$n $t $v laugh | tail -1; done
for f in laugh smile speechWidest; do (cd $W && python3 /tmp/mi/lowgeo.py $o/sal-head.$t.glb $fj $f); done
echo d > /tmp/mi/j231.$n.$t.done
