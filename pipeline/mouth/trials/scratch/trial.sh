#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# trial.sh tier name up_mm : fit with the upper row raised by up_mm (lower row kept in place), look at laugh faces
cd /home/user/workspace/VR-Poker/pipeline/mouth
t=$1; nm=$2; up=$3
python3 - $t $nm $up <<'PY'
import json, sys
t, nm, up = sys.argv[1], sys.argv[2], float(sys.argv[3])
j = json.load(open('fit/sal.json'))
tgt = j['rough'] if t == 'rough' and 'origin' in j.get('rough', {}) else j
o = list(tgt.get('origin', j['origin'])); o[1] = round(o[1] + up * 0.001, 5); tgt['origin'] = o
ls = list(tgt.get('lowerShiftMm', j['lowerShiftMm'])); s = tgt.get('scale', j['scale']); ls[1] = round(ls[1] - up / s, 3); tgt['lowerShiftMm'] = ls
json.dump(j, open(f'/tmp/mi/n8/fit_{nm}.json', 'w'), indent=2)
PY
python3 fit_mouth.py --man sal --tier $t --fit /tmp/mi/n8/fit_$nm.json --in /tmp/mi/n8/sal-head.$t.in.glb --out /tmp/mi/n8/t_$nm.$t.glb --report /tmp/mi/n8/t_$nm.$t.json --from 86f75e15a7a86c23efc80888d621f0b593580d80 > /dev/null 2>/tmp/mi/n8/t_$nm.err
python3 look.py --man sal --tier $t --glb /tmp/mi/n8/t_$nm.$t.glb --faces smile,laugh,laughC3b --views seat,front --png /tmp/mi/n8/out/t_$nm$t --out /tmp/mi/n8/t_$nm.$t.look.json > /dev/null 2>>/tmp/mi/n8/t_$nm.err
python3 - $t $nm <<'PY'
import json, sys
t, nm = sys.argv[1:]
l = json.load(open(f'/tmp/mi/n8/t_{nm}.{t}.look.json'))
print(t, nm, {k: (v['middle']['upperTeethOverOpening'], v['betweenLipAndUpperRow']['gums'], v['betweenLipAndUpperRow']['hollow'], v.get('across')) for k, v in l.items()})
PY
