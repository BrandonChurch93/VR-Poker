#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# sfre.sh <tier> <fit dir> <stills dir>: bar 1 read again from the stills and traces that stand (no draw): farcount.py with the box cut at the lips (B2438 (1)).
t=$1; D=$2; O=$3
set -- $(python3 /tmp/mi/firstrow.py $D/sal-head.$t.glb | cut -d" " -f1,4); n=$1; first=$2
echo "head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8): $n points, the piece from point $first"
for f in rest smile laugh speechWidest; do for v in seat front left34 right34; do
  [ -f $O/farbody/sal_${t}_${v}_${f}fb.png ] && python3 /tmp/mi/farcount.py $O/trace/sal_${t}_${v}_$f.json $O/farbody/sal_${t}_${v}_${f}fb.png 3 $first | cut -c1-1200
done; done
echo d > /tmp/mi/sfre.$t.done
