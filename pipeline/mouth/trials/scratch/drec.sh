#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# the game's own stills of Donnie's fit of record, from the committed tree
W=/home/user/workspace/VR-Poker; cd /tmp/wt20
O=/tmp/mouth-proof/donrec; B=/tmp/don/rec; mkdir -p $O/plain $O/body $O/probe $B
M=public/assets/men
for t in rough film; do
  node pipeline/mouth/proof.mjs --man Donnie --tiers $t --views seat,front,left34,right34 --faces rest,smile,laugh --out $O/plain 2>&1 | tail -1
  echo "plain $t" >> /tmp/mi/drec.progress
  node pipeline/mouth/proof.mjs --man Donnie --tiers $t --views seat,front --faces rest,laugh --body /tmp/bp/donnie-body.$t.glb --out $O/body 2>&1 | tail -1
  python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face aaWidest --out $B/aa.$t.glb | tail -1 | cut -c1-160
  node pipeline/mouth/proof.mjs --man Donnie --tiers $t --views seat,front --serve $B/aa.$t.glb --as aaWidest --body /tmp/bp/donnie-body.$t.glb --out $O/body 2>&1 | tail -1
  node pipeline/mouth/proof.mjs --man Donnie --tiers $t --views seat,front,left34,right34 --serve $B/aa.$t.glb --as aaWidest --out $O/plain 2>&1 | tail -1
  echo "body $t" >> /tmp/mi/drec.progress
  for f in rest smile laugh aaWidest; do
    python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe | tail -1 | cut -c1-200
    node pipeline/mouth/proof.mjs --man Donnie --tiers $t --views seat,front,left34,right34 --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/probe 2>&1 | tail -1
    echo "probe $t $f" >> /tmp/mi/drec.progress
  done
done
python3 $W/pipeline/mouth/green.py $O/probe/*.png > $O/probe/green.txt
echo done > /tmp/mi/drec.done
