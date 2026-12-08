#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt26; W=/home/user/workspace/VR-Poker; O=/tmp/mouth-proof/sal31/raw; mkdir -p $O /tmp/sal31/raw
for f in jawOpen1 speechWidest; do
python3 $W/pipeline/mouth/bake.py --man sal --glb /tmp/sal31/sal-head.rough.glb --face $f --out /tmp/sal31/raw/raw17.$f.glb > /tmp/sal31/raw/raw17.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat --serve /tmp/sal31/raw/raw17.$f.glb --as raw17$f --out $O > $O/log.raw17.$f.txt 2>&1 || echo "FAILED raw17 $f"
python3 $W/pipeline/mouth/bake.py --man sal --glb /tmp/sal30/V/sal-head.rough.glb --face $f --out /tmp/sal31/raw/fit0e.$f.glb > /tmp/sal31/raw/fit0e.$f.note 2>&1
node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat --serve /tmp/sal31/raw/fit0e.$f.glb --as fit0e$f --out $O > $O/log.fit0e.$f.txt 2>&1 || echo "FAILED fit0e $f"
done
echo d > /tmp/mi/sraw.done
