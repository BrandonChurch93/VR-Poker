#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# tnot.sh <name> <tier> <faces...>: the part mask of Sal's trial <name> with the tongue's triangles left out (notongue.py), front 13.3 and seat 26.3 degrees upright, beside ttrial.sh's stills
# SALD and SALO, when set, name another pair's fits and stills (j34r.sh)
n=$1; t=$2; shift 2; cd /tmp/wt26; W=/home/user/workspace/VR-Poker; D=${SALD:-/tmp/sal33}/$n; O=${SALO:-/tmp/mouth-proof/sal33/tongue}/$n; mkdir -p $D/b $O
for f in "$@"; do
python3 /tmp/mi/notongue.py $D/sal-head.$t.glb $D/b/nt.$t.glb | sed "s/^/$n $t /"
python3 $W/pipeline/mouth/bake.py --man sal --glb $D/b/nt.$t.glb --face $f --out $D/b/ntp.$t.$f.glb > $D/b/ntp.$t.$f.note 2>&1
python3 /tmp/mi/maskhead.py $D/b/ntp.$t.$f.glb $D/b/ntm.$t.$f.glb > $D/b/ntm.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --serve $D/b/ntm.$t.$f.glb --as ${f}notongue --out $O > $O/log.$t.$f.notongue.txt 2>&1 || echo "FAILED notongue $t $f"
rm -f $D/b/nt.$t.glb $D/b/ntp.$t.$f.glb $D/b/ntm.$t.$f.glb
for v in front seat; do python3 /tmp/mi/teethrow.py $O $t $v $f; done
done
echo d > /tmp/mi/tnot.$n.$t.done
