#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vsfre.sh <tier> <fit dir> <stills dir of one draw>: Vince's bar 1 read again from the stills and traces that stand (no draw): farcount.py with the box cut at
# the lips (B2438 (1)); sfre.sh for Vince's names (faces aaWidest laugh smile rest; views seat faceFront faceLeft34 faceRight34).
t=$1; D=$2; O=$3
set -- $(python3 /tmp/mi/firstrow.py $D/vince-head.$t.glb | cut -d" " -f1,4); n=$1; first=$2
echo "head $D/vince-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/vince-head.$t.glb | cut -c1-8): $n points, the piece from point $first"
for f in rest smile laugh aaWidest; do for v in seat faceFront faceLeft34 faceRight34; do
  [ -f $O/farbody/vince_${t}_${v}_${f}fb.png ] && python3 /tmp/mi/farcount.py $O/trace/vince_${t}_${v}_$f.json $O/farbody/vince_${t}_${v}_${f}fb.png 3 $first | cut -c1-1200
done; done
