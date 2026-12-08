#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vring3.sh <name> '<wallsIn json for rough>': Vince rough, fit H on a291090d plus wallsIn; the green probe from seat (26.3), front (13.3) and the near view at laugh, widest speech, smile
n=$1; W=/home/user/workspace/VR-Poker; D=/tmp/vin33/$n; O=/tmp/mouth-proof/vin33/$n; mkdir -p $D $O
python3 - "$2" $D/fit.json <<'P'
import json,sys
f=json.load(open('/tmp/mi/vinH.json')); f['wallsIn']={'rough':json.loads(sys.argv[1])}; json.dump(f,open(sys.argv[2],'w'),indent=1)
P
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh $D $D/fit.json rough | head -1
/tmp/mi/guard.sh || exit 1
/tmp/mi/vprobe.sh rough $D $O /tmp/mi/vp.$n.done seat,front,frontNear laugh aaWidest smile
cd $W; for f in $O/vince_rough_*probe.png; do python3 pipeline/mouth/green.py $f | head -1 | cut -c1-110; done
python3 -c "
import json; d=json.load(open('$D/vince.rough.json')); print('flesh', {k:v['points'] for k,v in d['throughTheFlesh'].items() if v['points']}, 'of', len(d['throughTheFlesh']), 'wallsIn', d.get('wallsIn'))"
echo d > /tmp/mi/vring3.$n.done
