#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# ttrial.sh <name> <tier> <faces...>: Sal's tongue trial <name> (fit in /tmp/sal33/<name>), over merge 31 (/tmp/wt26): plain and part mask, front 13.3 and seat 26.3 degrees upright
# SALD and SALO, when set, name another pair's fits and stills (j34r.sh)
n=$1; t=$2; shift 2; cd /tmp/wt26; W=/home/user/workspace/VR-Poker; D=${SALD:-/tmp/sal33}/$n; O=${SALO:-/tmp/mouth-proof/sal33/tongue}/$n; mkdir -p $D/b $O
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face $f --out $D/b/plain.$t.$f.glb > $D/b/plain.$t.$f.note 2>&1
python3 /tmp/mi/maskhead.py $D/b/plain.$t.$f.glb $D/b/mask.$t.$f.glb > $D/b/mask.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --serve $D/b/plain.$t.$f.glb --as ${f}plain --out $O > $O/log.$t.$f.plain.txt 2>&1 || echo "FAILED plain $t $f"
[ -n "$NOMASK" ] || node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --serve $D/b/mask.$t.$f.glb --as ${f}mask --out $O > $O/log.$t.$f.mask.txt 2>&1 || echo "FAILED mask $t $f"
rm -f $D/b/plain.$t.$f.glb $D/b/mask.$t.$f.glb
done
echo d > /tmp/mi/ttrial.$n.$t.done
