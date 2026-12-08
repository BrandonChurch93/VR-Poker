#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sprobeV.sh <tier> <flag> <pair dir> <stills dir> <views> <faces...> : the green probe over merge 25
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; t=$1; flag=$2; src=$3; O=$4; V=$5; shift 5
B=$src/probe; mkdir -p $O $B
for f in "$@"; do
  python3 $W/pipeline/mouth/bake.py --man sal --glb $src/sal-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe > $B/probe.$t.$f.note 2>&1
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views $V --serve $B/probe.$t.$f.glb --as ${f}probe --out $O > $O/log.$t.$f.txt 2>&1 || echo "FAILED $t $f"
done
echo done > $flag
