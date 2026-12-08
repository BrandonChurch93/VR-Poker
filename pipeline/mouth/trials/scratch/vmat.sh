#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vmat.sh: Vince rough H on 0299cc1f over merge 30 (/tmp/wtg30): the green probe as the game draws it and with every alpha step of the head's material off
cd /tmp/wtg30; O=/tmp/mouth-proof/vin30b/mat; mkdir -p $O
for f in aaWidest laugh; do
node /tmp/mi/mat30.mjs --man Vince --tier rough --view seat,frontNear,right34Near,left34Wide --serve /tmp/vin30/H/pb/probe.rough.$f.glb --points 6206 --out $O --as ${f}probe > $O/log.$f.txt 2>&1 || echo "FAILED $f"
done
echo d > /tmp/mi/vmat.done
