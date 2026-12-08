#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vfar.sh <fit name> <cut> <views> <faces...>: Vince rough trial <name>: the far green sheet (bake.py --far [--cut N]) drawn over merge 31
n=$1; cut=$2; v=$3; shift 3; W=/home/user/workspace/VR-Poker; D=/tmp/vin33/$n; O=/tmp/mouth-proof/vin33/$n/far$cut; mkdir -p $O $D/b
for f in "$@"; do
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $D/b/far.rough.$f.glb --far $( [ "$cut" != 0 ] && echo --cut $cut ) > $D/b/far$cut.$f.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers rough --views $v --serve $D/b/far.rough.$f.glb --as ${f}far --out $O > $O/logg.$f.txt 2>&1) || echo "FAILED far $f"
rm -f $D/b/far.rough.$f.glb
done
echo d > /tmp/mi/vfar.$n.$cut.done
