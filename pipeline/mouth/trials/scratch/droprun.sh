#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; O=/tmp/mouth-proof/salP/drop; mkdir -p $O
for t in 6424,6425,6439 6425,6426,6440 6425,6440,6439 6519,6425,6424 6519,6518,6425 6518,6517,6425 6517,6516,6425 6516,6426,6425; do
  n=${t//,/_}; python3 /tmp/mi/droptri.py /tmp/sal/P/probe/painted.rough.laugh.glb /tmp/sal/P/probe/drop.glb $t && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views seat --serve /tmp/sal/P/probe/drop.glb --as drop$n --out $O > $O/log.$n.txt 2>&1
done
echo d > /tmp/mi/drop.done
