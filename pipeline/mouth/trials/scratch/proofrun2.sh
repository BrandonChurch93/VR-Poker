#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
O=/tmp/mouth-proof/sal_3a0b2a4b; B=/tmp/mi/bake3; mkdir -p $O/probe $O/control $B
# gate first: the seat, four faces, both tiers
for t in rough film; do
  for f in laugh rest smile speechWidest; do
    python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.$t.glb --face $f --out $B/${t}_$f.glb --probe > $B/${t}_$f.json
    node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat --serve $B/${t}_$f.glb --as ${f}probe --out $O/probe
  done
  python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.$t.glb --face laugh --out $B/${t}_laugh_cut.glb --probe --cut 12 > $B/${t}_laugh_cut.json
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat --serve $B/${t}_laugh_cut.glb --as laughcut --out $O/control
  echo $t > /tmp/mi/q1.$t.done
done
# the reader's picture and the sheet: plain stills
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat,seat6,front,seat1 --faces laugh,smile,rest --out $O
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat --faces laugh,smile --out $O
echo done > /tmp/mi/q2.done
node pipeline/mouth/proof.mjs --man Sal --tiers film --views seat6,front --faces laugh --out $O
echo done > /tmp/mi/q3.done
# the other three views, rough then film
for t in rough film; do
  for f in laugh rest smile speechWidest; do
    node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,left34,right34 --serve $B/${t}_$f.glb --as ${f}probe --out $O/probe
    echo "$t $f" >> /tmp/mi/q4.progress
  done
done
echo done > /tmp/mi/q4.done
