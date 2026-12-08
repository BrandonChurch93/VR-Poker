#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sprobeP.sh <tier> <tag> <dir of the fitted pair> <stills dir> <faces...> : the green probe over merge 25, views seat, front, left34, right34
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; t=$1; tag=$2; src=$3; O=$4; shift 4
B=$src/probe; mkdir -p $O/$t $B
for f in "$@"; do
  python3 $W/pipeline/mouth/bake.py --man sal --glb $src/sal-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe > $B/probe.$t.$f.note 2>&1
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat,front,left34,right34 --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/$t > $O/$t/log.$f.txt 2>&1 || echo "FAILED $t $f"
  echo "probe $t $f $(date +%T)" >> /tmp/mi/sprobe.$tag.progress
done
echo done > /tmp/mi/sprobe.$tag.done
