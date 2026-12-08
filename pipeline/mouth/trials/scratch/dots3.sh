#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# dots3.sh <pair dir> <stills dir> <flag> <views> <faces...> : the whole piece painted and unpainted, rough
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; src=$1; O=$2; flag=$3; V=$4; shift 4; B=$src/probe; mkdir -p $B $O
[ -f $B/painted.rough.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $src/sal-head.rough.glb --out $B/painted.rough.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.rough.note 2>&1
for f in "$@"; do
  python3 $W/pipeline/mouth/bake.py --man sal --glb $B/painted.rough.glb --face $f --out $B/painted.rough.$f.glb > $B/painted.rough.$f.note 2>&1
  python3 $W/pipeline/mouth/bake.py --man sal --glb $src/sal-head.rough.glb --face $f --out $B/plain.rough.$f.glb > $B/plain.rough.$f.note 2>&1
  for k in painted plain; do node pipeline/mouth/proof.mjs --man Sal --tiers rough --views $V --serve $B/$k.rough.$f.glb --as $f$k --out $O > $O/log.$f.$k.txt 2>&1 || echo "FAILED $f $k"; done
done
echo d > $flag
