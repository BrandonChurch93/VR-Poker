#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; G=/tmp/vin29/H/vince-head.rough.glb; B=/tmp/vin29/H/probe; O=/tmp/mouth-proof/vin29
until [ -f /tmp/mi/vpr.done ]; do sleep 2; done
for f in laugh rest smile aaWidest; do node pipeline/mouth/proof.mjs --man Vince --tiers rough --views frontNear,left34Wide --serve $B/probe.rough.$f.glb --as ${f}probe --out $O/probe.rough > $O/probe.rough/log2.$f.txt 2>&1; done
python3 $W/pipeline/mouth/paint_parts.py --glb $G --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.note 2>&1
python3 $W/pipeline/mouth/bake.py --man vince --glb $B/painted.rough.glb --face laugh --out $B/painted.rough.laugh.glb > $B/painted.laugh.note 2>&1
python3 $W/pipeline/mouth/bake.py --man vince --glb $G --face laugh --out $B/plain.rough.laugh.glb > $B/plain.laugh.note 2>&1
python3 $W/pipeline/mouth/bake.py --man vince --glb $G --face laugh --out $B/probe1.rough.laugh.glb --probe --probe-mm 1.0 > $B/probe1.laugh.note 2>&1
mkdir -p $O/trace
for k in painted plain probe1; do node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat --serve $B/$k.rough.laugh.glb --as laugh$k --out $O/trace > $O/trace/log.$k.txt 2>&1; done
echo d > /tmp/mi/vq.done
