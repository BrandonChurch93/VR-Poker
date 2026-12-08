#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
W=/home/user/workspace/VR-Poker; cd /tmp/wt20
O=/tmp/mouth-proof/donrec3; B=/tmp/don/rec3; rm -rf $O $B; mkdir -p $O/plain $O/body $O/probe $B
M=$W/public/assets/men; P=/tmp/mi/drec3.progress; : > $P
run() { node pipeline/mouth/proof.mjs --man Donnie "$@" 2>&1 | tail -1; }
t=rough
run --tiers $t --views seat,frontNear,left34,right34Near --faces rest,smile,laugh --head $M/donnie-head.$t.glb --out $O/plain; echo "plain $t $(date +%T)" >> $P
python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face aaWidest --out $B/aa.$t.glb | tail -1 | cut -c1-160
run --tiers $t --views seat,frontNear,left34,right34Near --serve $B/aa.$t.glb --as aaWidest --out $O/plain
run --tiers $t --views seat,frontNear --faces rest,laugh --head $M/donnie-head.$t.glb --body /tmp/bp/donnie-body.$t.glb --out $O/body
run --tiers $t --views seat,frontNear --serve $B/aa.$t.glb --as aaWidest --body /tmp/bp/donnie-body.$t.glb --out $O/body; echo "body $t $(date +%T)" >> $P
for f in rest smile laugh aaWidest; do
  python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe | tail -1 | cut -c1-200
  run --tiers $t --views seat,frontNear,left34,right34Near --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/probe; echo "probe $t $f $(date +%T)" >> $P
done
python3 $W/pipeline/mouth/green.py $O/probe/*.png > $O/probe/green.rough.txt
echo rough > /tmp/mi/drec3.rough.done
t=film
run --tiers $t --views seat,frontNear,left34 --faces laugh --head $M/donnie-head.$t.glb --out $O/plain; echo "plain $t laugh $(date +%T)" >> $P
echo filmplain > /tmp/mi/drec3.filmplain.done
for f in laugh aaWidest; do
  python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe | tail -1 | cut -c1-200
  run --tiers $t --views seat,frontNear,left34 --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/probe; echo "probe $t $f $(date +%T)" >> $P
done
python3 $W/pipeline/mouth/green.py $O/probe/*.png > $O/probe/green.txt
echo done > /tmp/mi/drec3.done
