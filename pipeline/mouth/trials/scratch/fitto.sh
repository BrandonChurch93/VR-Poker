#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitto.sh dir commit : fit Sal's two tiers from dir/*.in.glb, out to dir (nothing written in the tree)
cd /home/user/workspace/VR-Poker/pipeline/mouth
d=$1; c=$2
for t in film rough; do
  ( python3 fit_mouth.py --man sal --tier $t --in $d/sal-head.$t.in.glb --out $d/sal-head.$t.glb --report $d/sal.$t.json --from $c > /dev/null 2>$d/fit.$t.err; echo $t $? ) &
done; wait
sha256sum $d/sal-head.film.glb $d/sal-head.rough.glb; stat -c '%s %n' $d/sal-head.film.glb $d/sal-head.rough.glb
