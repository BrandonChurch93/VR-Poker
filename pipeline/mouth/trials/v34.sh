#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v34.sh <name> [tiers]: a paint-only trial of Vince on the pair of 85191cf93: fit trials/vince.<name>.json (fitvin3.sh), the laugh's still on b29's view plain
# (vb29.sh; the mask is VT28's, the points do not move), then openread.py.
n=$1; TIERS=${2:-rough film}; W=/home/user/workspace/VR-Poker
/tmp/mi/fitvin3.sh /tmp/vin85/$n $W/pipeline/mouth/trials/vince.$n.json $TIERS
python3 -c "
import json
for t in '$TIERS'.split():
    r=json.load(open('/tmp/vin85/$n/vince.'+t+'.json')); print('$n',t,'throughTheFlesh',sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)),'points over',len(r['throughTheFlesh']),'faces; triangles',r['after']['triangles'],'piece',r['after']['pieceTriangles'],'; tongueTint',r.get('tongueTint'))"
for t in $TIERS; do /tmp/mi/slot.sh /tmp/mi/vb29.sh $t /tmp/vin85/$n/vince-head.$t.glb $n | rg -v "guard ok"; python3 /tmp/mi/openread.py "$n $t" /tmp/mouth-proof/vb29/$n/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/VT28mask/vince_${t}_cam_laugh.png | rg "inside|part 3\):|part 5\):"; done
echo d > /tmp/mi/v34.done
