#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sbody.sh <tier> <fit dir> <blue body|-> <stills dir> <flag> <views> <faces...>: Sal over merge 30 (/tmp/wt26), a baked face, with or without a body painted blue
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; t=$1; D=$2; BODY=$3; O=$4; flag=$5; V=$6; shift 6; B=$D/probe; mkdir -p $O $B
for f in "$@"; do
[ -f $B/plain.$t.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $B/plain.$t.$f.glb > $B/plain.$t.$f.note 2>&1
if [ "$BODY" = "-" ]; then node pipeline/mouth/proof.mjs --man Sal --tiers $t --views $V --serve $B/plain.$t.$f.glb --as ${f} --out $O > $O/log.$f.txt 2>&1 || echo "FAILED $f"
else node pipeline/mouth/proof.mjs --man Sal --tiers $t --views $V --serve $B/plain.$t.$f.glb --as ${f}body --body $BODY --out $O > $O/log.$f.txt 2>&1 || echo "FAILED $f"; fi
done
echo d > $flag
