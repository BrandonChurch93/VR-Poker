#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
O=/tmp/mouth-proof/sal_cc338364; B=/tmp/mi/bake4; mkdir -p $O/probe $O/control $B
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,seat6,front,seat1 --faces laugh,smile,rest --out $O
echo done > /tmp/mi/r1.done
for f in laugh rest smile speechWidest; do
  python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face $f --out $B/rough_$f.glb --probe > $B/rough_$f.json
  node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,front,left34,right34 --serve $B/rough_$f.glb --as ${f}probe --out $O/probe
done
python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face laugh --out $B/rough_laugh_cut.glb --probe --cut 12 > $B/rough_laugh_cut.json
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,front --serve $B/rough_laugh_cut.glb --as laughcut --out $O/control
echo done > /tmp/mi/r2.done
# film: the file is byte for byte 3a0b2a4b's
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat6,front --faces laugh --out $O
echo done > /tmp/mi/r3.done
for f in laugh rest smile speechWidest; do
  node pipeline/mouth/proof.mjs --man Sal --tiers film --views front,left34,right34 --serve /tmp/mi/bake3/film_$f.glb --as ${f}probe --out $O/probe
  echo "film $f" >> /tmp/mi/r4.progress
done
echo done > /tmp/mi/r4.done
