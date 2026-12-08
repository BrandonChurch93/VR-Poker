#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/salc.rough.done ]; do sleep 3; done
cd /tmp/wt20; O=/tmp/mouth-proof/sal24; mkdir -p $O/paint2
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers rough --views seat --faces laugh --ticks 18,70 --head /tmp/sal24/painted2.rough.glb --out $O/paint2 2>&1 | tail -1
echo done > /tmp/mi/sald.done
