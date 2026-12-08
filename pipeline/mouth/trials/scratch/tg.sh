#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# tg.sh <tier> <tag> <dir of the fitted pair> <stills dir> <views> <faces...> : teeth and gums (parts 1,2,4) painted magenta, baked face, drawn over merge 25
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; t=$1; tag=$2; src=$3; O=$4; v=$5; shift 5
B=$src/probe; mkdir -p $O/tg.$t $B
[ -f $B/tg.$t.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $src/sal-head.$t.glb --out $B/tg.$t.glb --parts 1,2,4 --colour 1,0,1 > $B/tg.$t.note 2>&1
for f in "$@"; do
  python3 $W/pipeline/mouth/bake.py --man sal --glb $B/tg.$t.glb --face $f --out $B/tg.$t.$f.glb > $B/tg.$t.$f.note 2>&1
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views $v --serve $B/tg.$t.$f.glb --as ${f}tg --out $O/tg.$t > $O/tg.$t/log.$f.txt 2>&1 || echo "FAILED $t $f"
done
echo done > /tmp/mi/tg.$tag.done
