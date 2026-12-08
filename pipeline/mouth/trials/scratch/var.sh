#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# var.sh tier tag dyUpperMm lowerShiftYMm [faces] [views] : a trial with the origin raised and the lower row shifted
cd /home/user/workspace/VR-Poker
python3 - "$2" "$3" "$4" <<'PY'
import json,sys
tag,dy,ls=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
f=json.load(open('pipeline/mouth/fit/sal.json')); f['origin'][1]=round(f['origin'][1]+dy/1000,5); f['lowerShiftMm']=[0,ls,0]
json.dump(f,open(f'/tmp/mi/fit.{tag}.json','w'))
PY
python3 pipeline/mouth/fit_mouth.py --man sal --tier $1 --fit /tmp/mi/fit.$2.json --in /tmp/mi/sal-head.$1.in.glb --out /tmp/mi/out/sal-head.$1.$2.glb --report /tmp/mi/out/sal.$1.$2.json | python3 /tmp/mi/rep.py | tail -2
python3 pipeline/mouth/look.py --man sal --tier $1 --glb /tmp/mi/out/sal-head.$1.$2.glb --faces ${5:-rest,smile,laugh,laughC3b,aaWidest} --views ${6:-front,seat} --png /tmp/mi/out/look$2 | python3 /tmp/mi/lk.py
