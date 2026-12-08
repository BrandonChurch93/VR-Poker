#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# mprobe.sh <man: sal|vince|donnie> <Man> <tier> <flag> <fitted glb> <work dir> <stills dir> <views> <faces...> : the green probe over merge 25
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; m=$1; M=$2; t=$3; flag=$4; glb=$5; B=$6; O=$7; V=$8; shift 8
mkdir -p $O $B
for f in "$@"; do
  python3 $W/pipeline/mouth/bake.py --man $m --glb $glb --face $f --out $B/probe.$t.$f.glb --probe > $B/probe.$t.$f.note 2>&1
  node pipeline/mouth/proof.mjs --man $M --tiers $t --views $V --serve $B/probe.$t.$f.glb --as ${f}probe --out $O > $O/log.$t.$f.txt 2>&1 || echo "FAILED $t $f"
done
echo done > $flag
