#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vK.sh <fit dir> <stills dir> <flag> <views> <faces...>: Vince rough with the body painted blue
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; D=$1; O=$2; flag=$3; V=$4; shift 4; B=$D/probe; mkdir -p $O $B
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $B/plain.rough.$f.glb > $B/plain.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views $V --serve $B/plain.rough.$f.glb --as ${f}body --body /tmp/vin29/H/probe/vince-body.rough.glb --out $O > $O/log.$f.txt 2>&1
done
echo d > $flag
