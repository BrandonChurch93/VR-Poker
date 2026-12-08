#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# trial2.sh name dy_mm dz_mm : rough only, on 7c44fbc1c's input; upper row and piece moved, lower row kept in place in y
cd /home/user/workspace/VR-Poker/pipeline/mouth
nm=$1; up=$2; fw=$3; D=/tmp/mi/n10
python3 - $nm $up $fw <<'PY'
import json, sys
nm, up, fw = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
j = json.load(open('fit/sal.json'))
tgt = j['rough']
o = list(tgt.get('origin', j['origin'])); o[1] = round(o[1] + up * 0.001, 5); o[2] = round(o[2] + fw * 0.001, 5); tgt['origin'] = o
ls = list(tgt.get('lowerShiftMm', j['lowerShiftMm'])); s = tgt.get('scale', j['scale']); ls[1] = round(ls[1] - up / s, 3); tgt['lowerShiftMm'] = ls
json.dump(j, open(f'/tmp/mi/n10/fit_{nm}.json', 'w'), indent=2)
print(nm, 'origin', o, 'lowerShift', ls)
PY
python3 fit_mouth.py --man sal --tier rough --fit $D/fit_$nm.json --in $D/sal-head.rough.in.glb --out $D/t_$nm.rough.glb --report $D/t_$nm.rough.json --from 7c44fbc1c07453b9648b0379735325cc47168d8c > /dev/null 2>$D/t_$nm.err
python3 sweep.py --man sal --tier rough --glb $D/t_$nm.rough.glb --out $D/t_$nm.sweep.json > /dev/null 2>>$D/t_$nm.err
python3 look.py --man sal --tier rough --glb $D/t_$nm.rough.glb --faces rest,smile,laugh,laughC3b,speechWidest --views seat,front,left34,right34 --png $D/out/t_$nm --out $D/t_$nm.look.json > /dev/null 2>>$D/t_$nm.err
python3 - $nm <<'PY'
import json, sys
nm = sys.argv[1]; D='/tmp/mi/n10'
r=json.load(open(f'{D}/t_{nm}.rough.json')); s=json.load(open(f'{D}/t_{nm}.sweep.json')); l=json.load(open(f'{D}/t_{nm}.look.json'))
print(nm, 'tris', r['after']['pieceTriangles'], r['after']['triangles'], 'bar4 faces', s['facesWithAPointInTheFlesh'], 'wall', s['hollowsWall']['places'], 'restmove', r['restLipsClosed']['largestMoveMm'], r['restLipsClosed']['movedOverOneMillimetre'])
print(' see', sum(v['seeThrough'] for v in l.values()), 'outside', {k:v['pieceSeenOutsideTheLipsOutline'] for k,v in l.items() if v['pieceSeenOutsideTheLipsOutline']})
for k,v in l.items():
    if k.startswith('rest'): print('  ',k,v['openingPixels'],v['shows'])
    elif k.split('.')[1] in ('seat','front') and not k.startswith('speech'): print('  ',k,v['middle']['upperTeethOverOpening'],'notches',v['upperRow']['notchesInTheLowerEdge'],'pieces',v['upperRow']['piecesCutApart'],'lipgap hollow',v['betweenLipAndUpperRow']['hollow'],'gums',v['betweenLipAndUpperRow']['gums'],'deep',v['betweenLipAndUpperRow']['deepestMm'])
PY
