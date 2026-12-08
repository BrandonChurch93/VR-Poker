#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
O=/tmp/mouth-proof/sal_e5b5c68d
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat6,front,seat,seat1 --faces laugh,rest,smile --out $O
echo rough-done > /tmp/mi/p1.done
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat6,front --faces laugh --out $O
echo film-laugh-done > /tmp/mi/p2.done
for f in laugh rest smile speechWidest; do
  python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face $f --out /tmp/mi/bake/rough_$f.glb --probe
  node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat,left34,right34 --serve /tmp/mi/bake/rough_$f.glb --as ${f}probe --out $O/probe
done
python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.rough.glb --face laugh --out /tmp/mi/bake/rough_laugh_cut.glb --probe --cut 12
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --serve /tmp/mi/bake/rough_laugh_cut.glb --as laughcut --out $O/control
echo rough-probe-done > /tmp/mi/p3.done
python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.film.glb --face laugh --out /tmp/mi/bake/film_laugh.glb --probe
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat,front,left34,right34 --serve /tmp/mi/bake/film_laugh.glb --as laughprobe --out $O/probe
echo film-probe-laugh-done > /tmp/mi/p4.done
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat6,front --faces rest --out $O
echo film-rest-done > /tmp/mi/p5.done
for f in speechWidest rest smile; do
  python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.film.glb --face $f --out /tmp/mi/bake/film_$f.glb --probe
  node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat,front,left34,right34 --serve /tmp/mi/bake/film_$f.glb --as ${f}probe --out $O/probe
  echo $f >> /tmp/mi/p6.progress
done
echo all-done > /tmp/mi/p6.done
