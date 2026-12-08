#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# dfit.sh : trial fit of Donnie on the swatched copies + look, both tiers side by side
cd /home/user/workspace/VR-Poker
for t in film rough; do
 ( python3 pipeline/mouth/fit_mouth.py --man donnie --tier $t --in /tmp/don/sw/donnie-head.$t.glb --out /tmp/don/out/donnie-head.$t.glb --report /tmp/don/out/donnie.$t.json --from trial >/dev/null 2>/tmp/don/out/err.$t || { echo FIT $t FAILED; tail -3 /tmp/don/out/err.$t; }
   python3 pipeline/mouth/look.py --man donnie --tier $t --glb /tmp/don/out/donnie-head.$t.glb --faces rest,smile,laugh,aaWidest --views seat,front,left34,right34 --png /tmp/mi/out/lkdon$t --out /tmp/don/out/donnie.$t.look.json >/dev/null 2>>/tmp/don/out/err.$t ) &
done; wait
python3 - <<'PY'
import json
for t in ('film','rough'):
    r=json.load(open(f'/tmp/don/out/donnie.{t}.json')); l=json.load(open(f'/tmp/don/out/donnie.{t}.look.json'))
    print('==',t,'after',r['after'],'room rest',r['roomMade']['rest'],'kept',{k:(v['points'],v['farthestMm'],v['notBroughtIn']) for k,v in r.get('hollowKeptInTheHead',{}).items()})
    print(' see',{k:v['seeThrough'] for k,v in l.items() if v['seeThrough']},'outside',{k:v['pieceSeenOutsideTheLipsOutline'] for k,v in l.items() if v['pieceSeenOutsideTheLipsOutline']})
    for k,v in l.items():
        if k.startswith('rest'): print('  ',k,v['openingPixels'],v['shows'])
        else: print('  ',k,v['middle']['upperTeethOverOpening'],v['shows'])
PY
