#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
O=/tmp/mouth-proof/sal_cc338364; O3=/tmp/mouth-proof/sal_3a0b2a4b; B=/tmp/mi/bake5
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,seat6,front --serve $B/roughcc33_smile.glb --as smilemix --out $O
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat --serve $B/rough3a0b_smile.glb --as smilemix --out $O3
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat --serve $B/film_smile.glb --as smilemix --out $O3
echo done > /tmp/mi/s1.done
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat6,front --faces laugh --out $O
echo done > /tmp/mi/s2.done
for f in laugh rest smile speechWidest; do
  node pipeline/mouth/proof.mjs --man Sal --tiers film --views front,left34,right34 --serve /tmp/mi/bake3/film_$f.glb --as ${f}probe --out $O/probe
  echo "film $f" >> /tmp/mi/s3.progress
done
echo done > /tmp/mi/s3.done
