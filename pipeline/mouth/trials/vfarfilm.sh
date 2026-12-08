#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vfarfilm.sh <fit dir> <stills dir> <views> <faces...>: Vince film: the plain bake traced, then the far green sheet, over merge 31
D=$1; O=$2; v=$3; shift 3; W=/home/user/workspace/VR-Poker; mkdir -p $O/trace $O/far0 $D/b
for f in "$@"; do
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.film.glb --face $f --out $D/b/plain.film.$f.glb > $D/b/plain.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier film --view $v --serve $D/b/plain.film.$f.glb --points 24524 --out $O/trace --as $f > $O/trace/log.$f.txt 2>&1) || echo "FAILED trace $f"
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.film.glb --face $f --out $D/b/far.film.$f.glb --far > $D/b/far0.$f.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers film --views $v --serve $D/b/far.film.$f.glb --as ${f}far --out $O/far0 > $O/far0/logg.$f.txt 2>&1) || echo "FAILED far $f"
rm -f $D/b/far.film.$f.glb
done
echo d > /tmp/mi/vfarfilm.done
