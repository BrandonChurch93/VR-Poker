#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# the game's own stills of Donnie's fit of record 6cb1097a, in the scratch tree of the heads' tip 511f3457
W=/home/user/workspace/VR-Poker; cd /tmp/wt20
O=/tmp/mouth-proof/donrec2; B=/tmp/don/rec2; rm -rf $O $B; mkdir -p $O/plain $O/body $O/probe $B
M=public/assets/men; P=/tmp/mi/drec2.progress; : > $P
run() { node pipeline/mouth/proof.mjs --man Donnie "$@" 2>&1 | tail -1; }
# ---------- rough: all of it
t=rough
run --tiers $t --views seat,frontNear,left34,right34Near --faces rest,smile,laugh --out $O/plain; echo "plain $t $(date +%T)" >> $P
run --tiers $t --views seat,frontNear --faces rest,laugh --body /tmp/bp/donnie-body.$t.glb --out $O/body
python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face aaWidest --out $B/aa.$t.glb | tail -1 | cut -c1-160
run --tiers $t --views seat,frontNear --serve $B/aa.$t.glb --as aaWidest --body /tmp/bp/donnie-body.$t.glb --out $O/body
run --tiers $t --views seat,frontNear,left34,right34Near --serve $B/aa.$t.glb --as aaWidest --out $O/plain; echo "body $t $(date +%T)" >> $P
for f in rest smile laugh aaWidest; do
  python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe | tail -1 | cut -c1-200
  run --tiers $t --views seat,frontNear,left34,right34Near --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/probe; echo "probe $t $f $(date +%T)" >> $P
done
echo rough > /tmp/mi/drec2.rough.done
# ---------- film: the short set (a film still takes about a minute)
t=film
run --tiers $t --views seat,left34 --faces laugh --out $O/plain; echo "plain $t laugh $(date +%T)" >> $P
run --tiers $t --views seat,frontNear --faces laugh,rest --body /tmp/bp/donnie-body.$t.glb --out $O/body; echo "body $t $(date +%T)" >> $P
python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face aaWidest --out $B/aa.$t.glb | tail -1 | cut -c1-160
run --tiers $t --views seat,frontNear --serve $B/aa.$t.glb --as aaWidest --body /tmp/bp/donnie-body.$t.glb --out $O/body; echo "body aa $t $(date +%T)" >> $P
for f in laugh aaWidest; do
  python3 $W/pipeline/mouth/bake.py --man donnie --glb $M/donnie-head.$t.glb --face $f --out $B/probe.$t.$f.glb --probe | tail -1 | cut -c1-200
  run --tiers $t --views seat,frontNear,left34 --serve $B/probe.$t.$f.glb --as ${f}probe --out $O/probe; echo "probe $t $f $(date +%T)" >> $P
done
run --tiers $t --views seat,frontNear --faces rest,smile --out $O/plain; echo "plain $t rest smile $(date +%T)" >> $P
python3 $W/pipeline/mouth/green.py $O/probe/*.png > $O/probe/green.txt
echo done > /tmp/mi/drec2.done
