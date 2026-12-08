#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vcut.sh <tier> <fit dir> <blue body> <stills dir> <flag> <views> <faces...>: Vince with a body painted blue
cd /tmp/wt20; W=/home/user/workspace/VR-Poker; t=$1; D=$2; BODY=$3; O=$4; flag=$5; V=$6; shift 6; B=$D/probe; mkdir -p $O $B
for f in "$@"; do
[ -f $B/plain.$t.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $B/plain.$t.$f.glb > $B/plain.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers $t --views $V --serve $B/plain.$t.$f.glb --as ${f}body --body $BODY --out $O > $O/log.$f.txt 2>&1 || echo "FAILED $f"
done
echo d > $flag
