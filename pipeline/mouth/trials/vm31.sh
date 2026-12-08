#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vm31.sh <fit dir> <stills dir> <views> <faces...>: Vince rough, a head as it lies in <fit dir>: the far sheet and the blue body, no trace
D=$1; O=$2; v=$3; shift 3; W=/home/user/workspace/VR-Poker; mkdir -p $O $D/b
for f in "$@"; do /tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $D/b/far.rough.$f.glb --far > $D/b/far0.$f.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers rough --views $v --serve $D/b/far.rough.$f.glb --body /tmp/vin33/WA/b/vince-body.rough.blue.glb --as ${f}fb --out $O > $O/log.$f.txt 2>&1) || echo "FAILED $f"
rm -f $D/b/far.rough.$f.glb; done; echo d > /tmp/mi/vm31.done
