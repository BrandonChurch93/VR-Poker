#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
D=/tmp/mouth-proof/sal_$(git rev-parse --short=8 HEAD); mkdir -p $D /tmp/mi/sm
[ -z "$(git status --short)" ] || { echo DIRTY; exit 1; }
node pipeline/mouth/proof.mjs --man Sal --tiers rough,film --views seat --faces smile --out $D
for t in rough film; do
  python3 pipeline/mouth/bake.py --man sal --glb public/assets/men/sal-head.$t.glb --face smile --out /tmp/mi/sm/$t.smile.glb > /dev/null
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat --serve /tmp/mi/sm/$t.smile.glb --as smilemix --out $D
done
ls $D; echo done > /tmp/mi/cells.done
