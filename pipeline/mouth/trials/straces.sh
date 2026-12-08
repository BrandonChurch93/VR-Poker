#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# straces.sh <fit dir> <out dir> <tier:face:points> ...: Sal: the plain bake of a face traced from the front (13.3 degrees upright; rough from the seat and both three-quarter views too) over the trace tree (B2139 (3))
D=$1; O=$2; shift 2; W=/home/user/workspace/VR-Poker; mkdir -p $O $D/b
for x in "$@"; do IFS=: read t f n <<< "$x"; /tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $D/b/tr.$t.$f.glb > $D/b/tr.$t.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Sal --tier $t --view $([ $t = rough ] && echo seat,front,left34,right34 || echo front) --serve $D/b/tr.$t.$f.glb --points $n --out $O --as $f > $O/log.$t.$f.txt 2>&1) || echo "FAILED trace $t $f"
rm -f $D/b/tr.$t.$f.glb; done; echo d > /tmp/mi/straces.done
