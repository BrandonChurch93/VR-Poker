#!/bin/bash
# saldraw.sh <label> <dir holding sal-head.rough.glb> <views>: B5006 (4). Sal, rough, the game's own take D2.10 frame 9 (night.first), the lit still and beside
# it <name>.parts.png (proofP.mjs --parts on the scratch tree /tmp/wt231: one flat colour a part, unlit, the material's own side kept; no lip loop named).
# A print's draw only: no fit, no file changed.
l=$1; D=$2; V=$3; O=/tmp/mouth-proof/sal231/take/parts/mend/$l; mkdir -p $O; cd /tmp/wt231
cp /tmp/mi/showcase.mend.json config/showcase.json
node pipeline/mouth/proofP.mjs --man Sal --tiers rough --views $V --take D2.10 --frames 9 --preset night.first --head $D/sal-head.rough.glb --parts --out $O > $O/log.rough.take.txt 2>&1 || echo "FAILED take $l rough"
cp /tmp/mi/showcase.mend.json config/showcase.json
echo "$l done $(date +%T) $(df -m /tmp | tail -1 | awk '{print $4}') MB"
