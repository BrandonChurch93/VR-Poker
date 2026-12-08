#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# B1540 (3): on merge 21 (worktree /tmp/wt20 at eb3f11d8) the body painted, seat 3x laugh, both tiers, three men
cd /tmp/wt20
for m in Donnie Vince Sal; do l=$(echo $m | tr A-Z a-z)
  for t in rough film; do
    node pipeline/mouth/proof.mjs --man $m --tiers $t --views seat,front --faces laugh --body /tmp/bp/$l-body.$t.glb --out /tmp/mouth-proof/body21 2>&1 | tail -1
  done
done
