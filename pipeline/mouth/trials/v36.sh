#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v36.sh <name> <tiers> [fovs]: a paint trial of Vince read on the light's tree /tmp/wtL (f214057cc, his switch off): fit (fitvin3.sh), stills (vl4.sh), openread.py.
n=$1; TIERS=${2:-film}; FOVS=${3:-13.3}; W=/home/user/workspace/VR-Poker
/tmp/mi/fitvin3.sh /tmp/vin85/$n $W/pipeline/mouth/trials/vince.$n.json $TIERS
python3 -c "
import json
for t in '$TIERS'.split():
    r=json.load(open('/tmp/vin85/$n/vince.'+t+'.json')); print('$n',t,'throughTheFlesh',sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)),'points over',len(r['throughTheFlesh']),'faces; triangles',r['after']['triangles'],'piece',r['after']['pieceTriangles'],'; hollowShade',r.get('hollowShade'))"
for t in $TIERS; do for f in $FOVS; do /tmp/mi/slot.sh /tmp/mi/vl4.sh $t /tmp/vin85/$n/vince-head.$t.glb $n 0 $f | rg -v "guard ok"; done
  python3 /tmp/mi/openread.py "$n $t" /tmp/mouth-proof/vl4/${n}_13.3/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/VT28mask/vince_${t}_cam_laugh.png | rg "inside|part 3\):|part 5\)"; done
