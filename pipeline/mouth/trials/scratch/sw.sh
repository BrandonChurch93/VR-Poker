#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
python3 pipeline/mouth/fit_mouth.py --man ${2:-sal} --tier $1 --in /tmp/mi/${2:-sal}-head.$1.in.glb --out /tmp/mi/out/${2:-sal}-head.$1.glb --report /tmp/mi/out/${2:-sal}.$1.json >/dev/null
python3 -c "
import json; r=json.load(open('/tmp/mi/out/${2:-sal}.$1.json')); print('room', r.get('roomMade'))"
python3 pipeline/mouth/sweep.py --man ${2:-sal} --tier $1 --glb /tmp/mi/out/${2:-sal}-head.$1.glb --out /tmp/mi/out/${2:-sal}.$1.sweep.json | python3 -c "
import json,sys; r=json.load(sys.stdin); print(r['tier'], r['facesTried'], r['facesWithAPointInTheFlesh'], r['worst']); print({k:(v['points'],v['deeperThan0.2mm'],v['deepestMm'],v['byPart']) for k,v in list(r['byFace'].items())[:12]}); print('idle', {k:(v['points'],v['deepestMm']) for k,v in r['shapesTheGameDoesNotDrive']['byShape'].items()})"
