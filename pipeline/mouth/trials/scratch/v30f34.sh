#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/probeL.done ] && [ -f /tmp/mi/vcut2.done ]; do sleep 3; done
cd /tmp/wt20; O=/tmp/mouth-proof/vin30/probe.film
for f in aaWidest laugh rest smile; do
  node pipeline/mouth/proof.mjs --man Vince --tiers film --views right34Near,left34Wide --serve /tmp/vin30/H/probef/probe.film.$f.glb --as ${f}probe --out $O > $O/log34.film.$f.txt 2>&1 || echo "FAILED $f"
done
echo d > /tmp/mi/v30f34.done
