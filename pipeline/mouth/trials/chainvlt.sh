#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainvl.sh <name>: a trial of Vince on the pair of 85191cf93: the fit pipeline/mouth/trials/vince.<name>.json on both tiers (fitvin3.sh), then the stills of
# chainvr.sh (the game's room on b29's view, plain and mask; the bench's front view, plain and mask), then the rows tplace.py and vlow.py and lowgeo.py.
n=$1; TIERS=${2:-rough film}; W=/home/user/workspace/VR-Poker
/tmp/mi/fitvin3.sh /tmp/vin85/$n $W/pipeline/mouth/trials/vince.$n.json $TIERS
grep -q FAILED /tmp/vin85/$n/fit.*.log 2>/dev/null; python3 -c "
import json
for t in '$TIERS'.split():
    r=json.load(open('/tmp/vin85/$n/vince.'+t+'.json')); print('$n',t,'throughTheFlesh',sum(v.get('points',0) for v in r['throughTheFlesh'].values() if isinstance(v,dict)),'points over',len(r['throughTheFlesh']),'faces; piece',r['after']['pieceTriangles'],'triangles; roomMade jawOpen',json.dumps(r['roomMade'].get('jawOpen'))[:400])"
/tmp/mi/chainvrt.sh $n /tmp/vin85/$n "$TIERS"
for t in $TIERS; do
  for v in "vb29/$n/vince_${t}_cam_laugh.png vb29/${n}mask/vince_${t}_cam_laugh.png room" "vbench/$n/vince_${t}_faceFront_laughplain.png vbench/$n/vince_${t}_faceFront_laughmask.png bench"; do set -- $v
    python3 /tmp/mi/vlow.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3"; python3 /tmp/mi/tplace.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3"; python3 /tmp/mi/vshare.py /tmp/mouth-proof/$1 /tmp/mouth-proof/$2 "$n $t $3" | cut -c1-400; done
  for f in laugh laughGame; do (cd $W && python3 /tmp/mi/lowgeo.py /tmp/vin85/$n/vince-head.$t.glb pipeline/mouth/trials/vince.$n.json $f); done
done
echo d > /tmp/mi/chainvl.$n.done
