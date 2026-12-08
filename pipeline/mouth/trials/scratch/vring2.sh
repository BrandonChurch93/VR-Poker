#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vring2.sh <name> <wallsIn json for rough>: Vince rough, fit H on a291090d plus wallsIn; green probe at frontNear, widest speech, over merge 31 (/tmp/wt26)
n=$1; W=/home/user/workspace/VR-Poker; D=/tmp/vin33/$n; O=/tmp/mouth-proof/vin33/$n; mkdir -p $D $O
python3 - "$2" $D/fit.json <<'P'
import json,sys
f=json.load(open('/tmp/mi/vinH.json')); f['wallsIn']={'rough':json.loads(sys.argv[1])}; json.dump(f,open(sys.argv[2],'w'),indent=1)
P
/tmp/mi/fitvin2.sh $D $D/fit.json rough | head -1
cd $W; python3 pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face aaWidest --out $D/probe.aaWidest.glb --probe > $D/probe.aaWidest.note 2>&1
cd /tmp/wt26; node pipeline/mouth/proof.mjs --man Vince --tiers rough --views frontNear --serve $D/probe.aaWidest.glb --as aaWidestprobe --out $O > $O/log.txt 2>&1 || echo FAILED
cd $W; python3 pipeline/mouth/green.py $O/vince_rough_frontNear_aaWidestprobe.png | head -1
python3 -c "
import json; d=json.load(open('$D/vince.rough.json')); print('flesh', {k:v['points'] for k,v in d['throughTheFlesh'].items() if v['points']}, 'wallsIn points', [w['points'] for w in d.get('wallsIn',[])])"
