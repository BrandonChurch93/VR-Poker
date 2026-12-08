#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vface3.sh (vface2.sh for any pair of Vince's: the head's points and the piece's first point are read off the fitted file by firstrow.py; its fourth word is not used). vface2.sh (vface.sh with $PFLAGS handed to proof.mjs alone, for --noChain): vfb.sh with $VFLAGS handed to the trace and to the stills (--faceTurn, --faceAim for the views faceFront, faceLeft34, faceRight34). vfb.sh <tier> <fit dir> <stills dir> <head's points> <views> <faces...>: Vince, bar 1 as ruled in B2139 (4): per face one still a view with the far green
# sheet round the head (bake.py --far) and the body painted unlit blue (body_probe.py --colour 0,0,1), over merge 31; the plain bake is traced where no trace
# of that face and view stands yet; farcount.py reads green over the piece's picture and blue in the piece's box. One line a still.
t=$1; D=$2; O=$3; n=$4; v=$5; shift 5; W=/home/user/workspace/VR-Poker; mkdir -p $O/trace $O/farbody $D/b
set -- $(python3 /tmp/mi/firstrow.py $D/vince-head.$t.glb | cut -d" " -f1,4) "$@"; n=$1; first=$2; shift 2; echo "head $D/vince-head.$t.glb blob $(git -C $W hash-object $D/vince-head.$t.glb | cut -c1-8): $n points, the piece from point $first"
[ -f $D/b/vince-body.$t.blue.glb ] || python3 $W/pipeline/mouth/body_probe.py --body /tmp/wt26/public/assets/men/vince-body.$t.glb --out $D/b/vince-body.$t.blue.glb --colour 0,0,1 > $D/b/body.$t.note 2>&1
for f in "$@"; do
need=""; for vv in ${v//,/ }; do [ -f $O/trace/vince_${t}_${vv}_$f.json ] || need="$need,$vv"; done; need=${need#,}
if [ -n "$need" ]; then /tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/plain.$t.$f.glb > $D/b/plain.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier $t --view $need --serve $D/b/plain.$t.$f.glb --points $n --out $O/trace --as $f $VFLAGS > $O/trace/log.$t.$f.txt 2>&1) || echo "FAILED trace $f"
rm -f $D/b/plain.$t.$f.glb; fi
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/far.$t.$f.glb --far > $D/b/far0.$f.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views $v --serve $D/b/far.$t.$f.glb --body $D/b/vince-body.$t.blue.glb --as ${f}fb --out $O/farbody $VFLAGS $PFLAGS > $O/farbody/log.$t.$f.txt 2>&1) || echo "FAILED far $f"
rm -f $D/b/far.$t.$f.glb
for vv in ${v//,/ }; do python3 /tmp/mi/farcount.py $O/trace/vince_${t}_${vv}_$f.json $O/farbody/vince_${t}_${vv}_${f}fb.png 3 $first | cut -c1-900; done
done
echo d > /tmp/mi/vface.$t.done
