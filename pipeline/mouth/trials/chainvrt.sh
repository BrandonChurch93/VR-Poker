#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chainvr.sh <name> <fit dir>: B2566 (3), (4): the stills for Vince's rows on a kind whose fit stands in <fit dir>: for each tier the laugh's peak in the game's room
# on b29's view (13.3 degrees upright; vb29.sh) plain and as the part mask (maskhead.py on the head, the faces driven by the game), and on the bench's front view
# (13.3 degrees upright; vbench.sh, plain and mask). Stills in /tmp/mouth-proof/vb29/<name>, /tmp/mouth-proof/vb29/<name>mask, /tmp/mouth-proof/vbench/<name>.
n=$1; D=$2; TIERS=${3:-rough film}
for t in $TIERS; do
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t $D/vince-head.$t.glb $n > /tmp/mi/vb29.$n.$t.log 2>&1
  python3 /tmp/mi/maskhead.py $D/vince-head.$t.glb $D/mask.$t.glb > $D/mask.$t.note 2>&1
  /tmp/mi/slot.sh /tmp/mi/vb29.sh $t $D/mask.$t.glb ${n}mask > /tmp/mi/vb29.${n}mask.$t.log 2>&1; rm -f $D/mask.$t.glb
  /tmp/mi/slot.sh /tmp/mi/vbench.sh $t $D $n > /tmp/mi/vbench.$n.$t.log 2>&1
  echo d > /tmp/mi/chainvr.$n.$t.done
done
echo d > /tmp/mi/chainvr.$n.done
