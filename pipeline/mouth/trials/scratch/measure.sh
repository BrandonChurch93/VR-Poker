#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# measure.sh man : sweep + look on the built pair, short print
cd /home/user/workspace/VR-Poker
m=$1
for t in film rough; do
  ( python3 pipeline/mouth/sweep.py --man $m --tier $t --glb public/assets/men/$m-head.$t.glb --out pipeline/mouth/built/$m.$t.sweep.json > /dev/null
    python3 pipeline/mouth/look.py --man $m --tier $t --glb public/assets/men/$m-head.$t.glb --faces rest,smile,laugh,laughC3b,speechWidest,aaWidest --views seat,front,left34,right34 --png /tmp/mi/out/lk$m$t --out pipeline/mouth/built/$m.$t.look.json > /dev/null ) &
done; wait
for t in film rough; do python3 - $m $t <<'PY'
import json,sys
m,t=sys.argv[1:]
r=json.load(open(f'pipeline/mouth/built/{m}.{t}.json')); s=json.load(open(f'pipeline/mouth/built/{m}.{t}.sweep.json')); l=json.load(open(f'pipeline/mouth/built/{m}.{t}.look.json'))
print('==',m,t,'after',r['after'],'closed',r.get('restLipsClosed'))
print(' kept in head', {k:(v['points'],v['farthestMm'],v['notBroughtIn']) for k,v in r.get('hollowKeptInTheHead',{}).items()})
print(' sweep', {k:v for k,v in s.items() if not isinstance(v,(dict,list))}, str({k:v for k,v in s.items() if isinstance(v,dict)})[:600])
print(' see', sum(v['seeThrough'] for v in l.values()), 'beyond1px', {k:v['ofThoseMoreThanAPixelOffTheOutline'] for k,v in l.items() if v['ofThoseMoreThanAPixelOffTheOutline']}, 'outside', sum(v['pieceSeenOutsideTheLipsOutline'] for v in l.values()), {k:v['pieceSeenOutsideTheLipsOutline'] for k,v in l.items() if v['pieceSeenOutsideTheLipsOutline']})
for k,v in l.items():
    if k.startswith('rest'): print(' ',k,v['openingPixels'],v['shows'])
    if k.startswith('laugh') or k.startswith('smile'): print(' ',k,v['middle']['upperTeethOverOpening'],v.get('upperRow'),v.get('betweenLipAndUpperRow'))
PY
done
