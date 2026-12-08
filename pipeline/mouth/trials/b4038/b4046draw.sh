#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# ru2draw.sh <step: take|faces|speech> <tier> <label> <dir of sal-head.<tier>.glb>: B3916, one draw step of the sheet for Sal's lower row's trial raise, on the
# scratch tree /tmp/wt231 (laid at 1d81c7dae: the joiner's c833bf2be + the fit f7bf99f0d + the faces' dafddb6ae, so the laugh is the one dafddb6ae gives),
# Env RU2SET names the stills' set (ru2: the laugh of dafddb6ae; p9: the scratch tree's live.ts at p9's pose, B3951). faces and speech ask --nocaptions.
# with the bench's proof.mjs of /tmp/wt26 copied in as pipeline/mouth/proofT.mjs (the tree's own proof.mjs knows no --take). Views: seat6 (the seat's eye,
# 13.3 degrees upright: "close") and seat (26.3). take: the game's take F1.03 frame 124 on night.first (proof's seed 1987; m260's was 1988); faces: rest and the
# smile by the page's own face code; speech: the widest speech shape baked into the head by bake.py and served at rest. Run through slot.sh, one at a time.
s=$1; t=$2; l=$3; D=$4; O=/tmp/mouth-proof/sal231/take/${RU2SET:-ru2}/$l; W=/home/user/workspace/VR-Poker; mkdir -p $O; cd /tmp/wt231
case $s in
  take) node pipeline/mouth/proofT.mjs --man Sal --tiers $t --views ${VIEWS:-seat6,seat1} --take F1.03 --frames 124 --preset night.first --head $D/sal-head.$t.glb --out $O > $O/log.$t.take.txt 2>&1 || echo "FAILED take $l $t";;
  faces) node pipeline/mouth/proofT.mjs --man Sal --tiers $t --views ${VIEWS:-seat6,seat1} --faces rest,smile --nocaptions --head $D/sal-head.$t.glb --out $O > $O/log.$t.faces.txt 2>&1 || echo "FAILED faces $l $t";;
  speech) python3 $W/pipeline/mouth/bake.py --man sal --glb $D/sal-head.$t.glb --face speechWidest --out /tmp/mi/ru2bake.$l.$t.glb > $O/bake.$t.note 2>&1 || { echo "FAILED bake $l $t"; exit 1; }
    node pipeline/mouth/proofT.mjs --man Sal --tiers $t --views ${VIEWS:-seat6,seat1} --serve /tmp/mi/ru2bake.$l.$t.glb --as speechWidest --nocaptions --out $O > $O/log.$t.speech.txt 2>&1 || echo "FAILED speech $l $t"; rm -f /tmp/mi/ru2bake.$l.$t.glb;;
esac
echo "$s $t $l done $(date +%T) $(df -m / | tail -1 | awk '{print $4}') MB"
