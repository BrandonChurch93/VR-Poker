#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# h1r.sh <lot> <tier>: one lot of Sal's hollow on one tier (B2296 (4)): fit on the pair 9b9243fd7 with the standing piece, plain and mask stills of the widest
# speech and the laugh from the front and the seat, then the hollow's and the gum's rows (rootrow.py) and the parts' lum (plum.py); run through slot.sh
n=$1; t=$2; T=/tmp/mouth-proof/sal33/tongue
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json $t | sed "s/^/$n fit /"
echo "$n $t blob $(git -C /home/user/workspace/VR-Poker hash-object /tmp/sal33/$n/sal-head.$t.glb | cut -c1-8)"
python3 -c "
import json; r=json.load(open('/tmp/sal33/$n/sal.$t.json')); print('$n $t throughTheFlesh', sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)), 'points over', len(r['throughTheFlesh']), 'faces; hollowShade', json.dumps(r.get('hollowShade')), 'after', json.dumps(r.get('after'))[:200])"
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n $t speechWidest laugh
for f in laugh speechWidest; do for v in front seat; do python3 /tmp/mi/plum.py $T/$n $t $v $f; python3 /tmp/mi/rootrow.py $T/$n $t $v $f; python3 /tmp/mi/tlum.py $T/$n $t $v $f; done; done
echo d > /tmp/mi/$n.$t.done
