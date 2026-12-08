#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20
for v in p3 p4; do node pipeline/mouth/proof.mjs --man Vince --line C6.21 --tiers rough --views seat --faces laugh --ticks 80,92 --head /tmp/vin25/$v/vince-head.rough.glb --out /tmp/mouth-proof/vin25/$v > /tmp/vin25/$v.log 2>&1 || echo FAILED $v; done
echo done > /tmp/vin25/vj.done
