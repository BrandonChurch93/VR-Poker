#!/bin/bash
# partsdraw.sh <take|speech> <tier> <label> <dir of the pair> <views> <config: m292|mend>: B4146's print by part masks; the lit still and beside it <name>.parts.png
# (proofP.mjs --parts on the scratch tree /tmp/wt231). The config's state is laid for the draw and the mended one put back after.
s=$1; t=$2; l=$3; D=$4; V=$5; C=$6; O=/tmp/mouth-proof/sal231/take/parts/$C/$l; W=/home/user/workspace/VR-Poker; mkdir -p $O; cd /tmp/wt231
cp /tmp/mi/showcase.$C.json config/showcase.json
case $s in
  take) node pipeline/mouth/proofP.mjs --man Sal --tiers $t --views $V --take F1.03 --frames 124 --preset night.first --head $D/sal-head.$t.glb --parts --loop /tmp/mi/loop.$l.$t.json --out $O > $O/log.$t.take.txt 2>&1 || echo "FAILED take $l $t";;
  speech) python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face speechWidest --out /tmp/mi/pbake.$l.$t.glb > $O/bake.$t.note 2>&1 || { echo "FAILED bake"; exit 1; }
    node pipeline/mouth/proofP.mjs --man Sal --tiers $t --views $V --serve /tmp/mi/pbake.$l.$t.glb --as speechWidest --nocaptions --parts --loop /tmp/mi/loop.$l.$t.json --out $O > $O/log.$t.speech.txt 2>&1 || echo "FAILED speech $l $t"; rm -f /tmp/mi/pbake.$l.$t.glb;;
esac
cp /tmp/mi/showcase.mend.json config/showcase.json
echo "$s $t $l $C done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"
