#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; O=/tmp/mouth-proof/sal24; rm -rf $O; mkdir -p $O/on $O/off
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers film --views seat --faces laugh --ticks 18,70 --out $O/on 2>&1 | tail -2
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers film --views seat --faces laugh --ticks 18,70 --noshadow --out $O/off 2>&1 | tail -2
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers rough --views seat --faces laugh --ticks 18,70 --out $O/on 2>&1 | tail -2
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers rough --views seat --faces laugh --ticks 18,70 --noshadow --out $O/off 2>&1 | tail -2
echo done > /tmp/mi/salb.done
