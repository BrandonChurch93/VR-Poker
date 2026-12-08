#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; B=/tmp/vin30/H/probe; O=/tmp/mouth-proof/vin30/flip.rough; mkdir -p $O
for s in 10275 10276 10275_10276 10299_10300_10298 10212; do
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views frontNear --serve $B/flip.aw.$s.glb --as aw$s --out $O > $O/log.aw.$s.txt 2>&1 || echo FAILED aw $s
done
for s in 10275 10276 10299 10275_10276; do
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat,frontNear --serve $B/flip.la.$s.glb --as la$s --out $O > $O/log.la.$s.txt 2>&1 || echo FAILED la $s
done
echo d > /tmp/mi/vflip.done
