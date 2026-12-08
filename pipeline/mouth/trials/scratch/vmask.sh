#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vmask.sh: Vince rough, my fit H on his head a291090d (blob 9d975468), widest speech baked in, trial 1's body (blob 1237c881) painted blue, seat 26.3 degrees, 1080 px, the game's page over merge 25
cd /tmp/wt20; O=/tmp/mouth-proof/vin29/mask; mkdir -p $O
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat --serve /tmp/vin29/mask/fit.rough.aaWidest.glb --as aaWidestbody --body /tmp/vin29/mask/vince-body.rough.blue.glb --out $O > $O/log.body.txt 2>&1 || echo FAILED body
node pipeline/mouth/proof.mjs --man Vince --tiers rough --views seat --serve /tmp/vin29/mask/fit.rough.aaWidest.glb --as aaWidest --out $O > $O/log.plain.txt 2>&1 || echo FAILED plain
echo d > /tmp/mi/vmask.done
