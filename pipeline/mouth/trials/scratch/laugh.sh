#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
D=/tmp/mouth-proof/sal_$(git rev-parse --short=8 HEAD); mkdir -p $D
[ -z "$(git status --short)" ] || { echo DIRTY; echo done > /tmp/mi/laugh.done; exit 1; }
node pipeline/mouth/proof.mjs --man Sal --tiers rough,film --views seat --faces laugh --out $D
echo done > /tmp/mi/laugh.done
