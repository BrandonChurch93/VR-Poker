#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# try.sh tier tag [faces] [views] [man]
cd /home/user/workspace/VR-Poker
m=${5:-sal}
python3 pipeline/mouth/fit_mouth.py --man $m --tier $1 --in /tmp/mi/$m-head.$1.in.glb --out /tmp/mi/out/$m-head.$1.glb --report /tmp/mi/out/$m.$1.json | python3 /tmp/mi/rep.py
python3 pipeline/mouth/look.py --man $m --tier $1 --glb /tmp/mi/out/$m-head.$1.glb --faces ${3:-rest,smile,laugh,aaWidest} --views ${4:-front,seat} --png /tmp/mi/out/look$2 | python3 /tmp/mi/lk.py
