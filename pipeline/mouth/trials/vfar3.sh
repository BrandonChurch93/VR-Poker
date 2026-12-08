#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vfar3.sh <tier> <fit dir> <stills dir> <head's points> <views> <faces...>: Vince: per face the plain bake traced, then the far green sheet, over merge 31; one line a still at the end
t=$1; D=$2; O=$3; n=$4; v=$5; shift 5; W=/home/user/workspace/VR-Poker; mkdir -p $O/trace $O/far0 $D/b
first=$([ $t = film ] && echo 22155 || echo 5657)
for f in "$@"; do
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/plain.$t.$f.glb > $D/b/plain.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier $t --view $v --serve $D/b/plain.$t.$f.glb --points $n --out $O/trace --as $f > $O/trace/log.$f.$v.txt 2>&1) || echo "FAILED trace $f"
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/far.$t.$f.glb --far > $D/b/far0.$f.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views $v --serve $D/b/far.$t.$f.glb --as ${f}far --out $O/far0 > $O/far0/logg.$f.$v.txt 2>&1) || echo "FAILED far $f"
rm -f $D/b/far.$t.$f.glb $D/b/plain.$t.$f.glb
for vv in ${v//,/ }; do python3 /tmp/mi/farcount.py $O/trace/vince_${t}_${vv}_$f.json $O/far0/vince_${t}_${vv}_${f}far.png 3 $first | cut -c1-420; done
done
echo d > /tmp/mi/vfar3.done
