#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vtr.sh <fit name>: Vince rough trial <name>: plain bakes of the laugh and the widest speech traced from frontNear and front
n=$1; W=/home/user/workspace/VR-Poker; D=/tmp/vin33/$n; O=/tmp/mouth-proof/vin33/$n/trace; mkdir -p $O $D/b
for f in laugh aaWidest; do
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $D/b/plain.rough.$f.glb > $D/b/plain.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier rough --view frontNear,front,seat --serve $D/b/plain.rough.$f.glb --points 6206 --out $O --as $f > $O/log.$f.txt 2>&1) || echo "FAILED trace $f"
done
echo d > /tmp/mi/vtr.$n.done
