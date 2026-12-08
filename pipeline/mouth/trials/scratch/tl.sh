#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
for t in rough film; do for f in 100 060 036; do
  python3 /tmp/mi/teethlight.py /tmp/mi/n13/sal-head.$t.glb /tmp/mi/tl/$t.$f.glb 0.${f#0} 2>&1 | tail -1
  [ $f = 100 ] && cp /tmp/mi/n13/sal-head.$t.glb /tmp/mi/tl/$t.$f.glb
  python3 pipeline/mouth/bake.py --man sal --glb /tmp/mi/tl/$t.$f.glb --face laugh --out /tmp/mi/tl/$t.$f.laugh.glb > /dev/null
  node pipeline/mouth/proof.mjs --man Sal --tiers $t --views seat --serve /tmp/mi/tl/$t.$f.laugh.glb --as tl$f --out /tmp/mouth-proof/trial_n13
  echo "$t $f" >> /tmp/mi/tl.progress
done; done
echo done > /tmp/mi/tl.done
