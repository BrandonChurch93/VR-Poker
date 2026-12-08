#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# near.sh <tier> <tag> <pair dir> <stills dir> <kind: probe|tg> <faces...> : the two three-quarter views from 0.6 m (no other man's head between)
cd /tmp/wt20; t=$1; tag=$2; src=$3; O=$4; k=$5; shift 5; mkdir -p $O/near.$t
for f in "$@"; do node pipeline/mouth/proof.mjs --man Sal --tiers $t --views left34Near,right34Near --serve $src/probe/$k.$t.$f.glb --as ${f}$k --out $O/near.$t > $O/near.$t/log.$k.$f.txt 2>&1 || echo "FAILED $f"; done
echo d > /tmp/mi/near.$tag.done
