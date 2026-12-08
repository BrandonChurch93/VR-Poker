#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# v33rows.sh <name>: the stills of chainvrt.sh for a fitted trial of Vince (room plain and mask, bench plain and mask, both tiers), the seat's still at 26.3 degrees
# upright, then the rows: hollowred.py (B3080 (3)) and chainvlt.sh's (vlow, tplace, vshare, lowgeo), and the fit's own counts.
n=$1; W=/home/user/workspace/VR-Poker
/tmp/mi/chainvrt.sh $n /tmp/vin85/$n "rough film"
for t in rough film; do /tmp/mi/slot.sh /tmp/mi/vb29s.sh $t /tmp/vin85/$n/vince-head.$t.glb $n | rg -v "guard ok"; done
python3 -c "
import json
for t in ('rough','film'):
    r=json.load(open('/tmp/vin85/$n/vince.'+t+'.json')); print('$n',t,'throughTheFlesh',sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)),'points over',len(r['throughTheFlesh']),'faces; piece',r['after']['pieceTriangles'],'triangles; hollowSides',json.dumps(r.get('hollowSides')))"
for t in rough film; do
  python3 /tmp/mi/hollowred.py /tmp/mouth-proof/vb29/$n/vince_${t}_cam_laugh.png /tmp/mouth-proof/vb29/${n}mask/vince_${t}_cam_laugh.png "$n $t room"
  for v in "vb29/$n/vince_${t}_cam_laugh.png vb29/${n}mask/vince_${t}_cam_laugh.png room" "vbench/$n/vince_${t}_faceFront_laughplain.png vbench/$n/vince_${t}_faceFront_laughmask.png bench"; do set -- $v
    python3 /tmp/mi/vlow.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3"; python3 /tmp/mi/tplace.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3"; python3 /tmp/mi/vshare.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3" | cut -c1-400; done
done
echo d > /tmp/mi/v33rows.done
