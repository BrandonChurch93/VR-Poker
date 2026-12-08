#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# ltfit.sh <name> <rough.lowerRowUpAtJawOpenMm> [plain]: B3126 (6), Sal's lower teeth at the laugh: fitB (fit/sal.json on his rough of 69909600a) with that one
# number changed, rough alone, into /tmp/salLT/<name>; then the part mask (and with "plain" the plain still) at D2.10 frame 9 on the game's own take, close 13.3
# and seat 26.3 degrees upright, and the lower row's px seen beside the upper row's.
n=$1; mm=$2; cd /home/user/workspace/VR-Poker; mkdir -p /tmp/salLT/$n; fj=pipeline/mouth/trials/sal.$n.json
python3 - $n $mm <<'P'
import json, sys
n, mm = sys.argv[1], float(sys.argv[2]); d = json.load(open('pipeline/mouth/fit/sal.json')); was = d['rough']['lowerRowUpAtJawOpenMm']; d['rough']['lowerRowUpAtJawOpenMm'] = mm
d['trial'] = f"{n} (B3126 (6), Sal's lower teeth at the laugh): fitB with rough.lowerRowUpAtJawOpenMm {was} -> {mm} and nothing else; rough alone; on his pair of 69909600a. A trial, never shipped."
json.dump(d, open(f'pipeline/mouth/trials/sal.{n}.json', 'w'), indent=1)
P
python3 pipeline/mouth/fit_mouth.py --man sal --tier rough --in /tmp/salw/head.69909600.rough.glb --out /tmp/salLT/$n/sal-head.rough.glb --report /tmp/salLT/$n/sal.rough.json --from 69909600a09f6e247f29f909d0f0da0e321ee393 --fit $fj > /tmp/salLT/$n/fit.log 2>&1 || echo FAILED fit $n
echo "$n rough blob $(git hash-object /tmp/salLT/$n/sal-head.rough.glb | cut -c1-8)"
python3 - $n <<'P'
import json, sys
r = json.load(open(f'/tmp/salLT/{sys.argv[1]}/sal.rough.json')); t = r['throughTheFlesh']; j = r['roomMade'].get('jawOpen', {})
print(sys.argv[1], 'points through the flesh over', len(t), 'faces:', sum(v['points'] for v in t.values()), '| triangles', r['after']['triangles'], 'piece', r['after']['pieceTriangles'], '| at jawOpen teeth stepped back up to', j.get('farthestToothMm'), 'mm, middle', {k: v for k, v in j.get('teeth', {}).items() if abs(float(k.split()[2])) < 6})
P
O=/tmp/mouth-proof/b2952
for k in mask ${3:-}; do d=$O/$n$([ $k = mask ] && echo mask); mkdir -p $d; h=/tmp/salLT/$n/sal-head.rough.glb
  if [ $k = mask ]; then h=/tmp/salw/m.$n.glb; python3 /tmp/mi/maskhead.py /tmp/salLT/$n/sal-head.rough.glb $h > /dev/null; fi
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --take D2.10 --frames 9 --head $h --out $d > $O/log.$n$k.txt 2>&1 || echo FAILED $n $k" | rg -v "guard ok"
  mv $d/sal_rough_front_D2.10_f9.png $d/sal_rough_front13.3_D2.10_f9.png; mv $d/sal_rough_seat_D2.10_f9.png $d/sal_rough_seat26.3_D2.10_f9.png; [ $k = mask ] && rm -f $h
done
python3 /tmp/mi/ltread.py $n
echo d > /tmp/mi/lt.done
