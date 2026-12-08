#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; B=/tmp/vin29/H/probe; O=/tmp/mouth-proof/vin29/body; mkdir -p $O
python3 $W/pipeline/mouth/body_probe.py --body public/assets/men/vince-body.rough.glb --out $B/vince-body.rough.glb --colour 0,0,1 > $B/body.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,frontNear --serve $B/plain.rough.aaWidest.glb --as aaWidestbody --body $B/vince-body.rough.glb --out $O > $O/log.txt 2>&1
echo d > /tmp/mi/vbody.done
