#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# p11r.sh <lot> <tier> <piece dir>: one lot of Sal's lit tongue on a trial piece, one tier (B2303 (3)): fit (pair 9b9243fd7), plain and mask stills, the mask with no tongue, rows; run through slot.sh
n=$1; t=$2; pd=$3; T=/tmp/mouth-proof/sal33/tongue
/tmp/mi/fitsal9p.sh /tmp/sal33/$n /tmp/mi/sal.$n.json $pd $t | sed "s/^/$n fit /"
echo "$n $t blob $(git -C /home/user/workspace/VR-Poker hash-object /tmp/sal33/$n/sal-head.$t.glb | cut -c1-8)"
python3 -c "
import json; r=json.load(open('/tmp/sal33/$n/sal.$t.json')); print('$n $t throughTheFlesh', sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)), 'points over', len(r['throughTheFlesh']), 'faces; after', json.dumps(r.get('after'))[:200])"
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n $t speechWidest laugh
/tmp/mi/tnot.sh $n $t speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/ttop.py $T/$n $t $v $f; python3 /tmp/mi/tlum.py $T/$n $t $v $f; python3 /tmp/mi/plum.py $T/$n $t $v $f; python3 /tmp/mi/tover.py $T/$n $t $v $f; python3 /tmp/mi/tstraight.py $T/$n $t $v $f; python3 /tmp/mi/trow3.py $T/$n $t $v $f; python3 /tmp/mi/tgap.py $T/$n $t $v $f; done; done
echo d > /tmp/mi/$n.$t.done
