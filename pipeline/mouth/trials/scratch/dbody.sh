#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/don29/A/probe; O=/tmp/mouth-proof/don29/body; mkdir -p $O
G=/tmp/don29/A/donnie-head.rough.glb
python3 $W/pipeline/mouth/body_probe.py --body public/assets/men/donnie-body.rough.glb --out $B/donnie-body.rough.glb --colour 0,0,1 > $B/body.note 2>&1
python3 $W/pipeline/mouth/paint_parts.py --glb $G --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.note 2>&1
python3 $W/pipeline/mouth/bake.py --man donnie --glb $B/painted.rough.glb --face aaWidest --out $B/painted.rough.aaWidest.glb > $B/painted.aaWidest.note 2>&1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat --serve $B/painted.rough.aaWidest.glb --as aaWidestpaintedbody --body $B/donnie-body.rough.glb --out $O > $O/log.txt 2>&1
echo d > /tmp/mi/dbody.done
