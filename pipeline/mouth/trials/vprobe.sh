#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vprobe.sh <tier> <fit dir> <stills dir> <flag> <views> <faces...>: Vince over merge 31 (/tmp/wt26): the green probe
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; t=$1; D=$2; O=$3; flag=$4; v=$5; shift 5; mkdir -p $O $D/b
for f in "$@"; do
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/probe.$t.$f.glb --probe > $D/b/probe.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Vince --tiers $t --views $v --serve $D/b/probe.$t.$f.glb --as ${f}probe --out $O > $O/logg.$t.$f.txt 2>&1 || echo "FAILED probe $t $f"
rm -f $D/b/probe.$t.$f.glb
done
echo d > $flag
