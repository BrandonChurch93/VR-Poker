#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vtr2.sh <fit name> <faces...>: Vince rough trial <name>: plain bakes traced from frontNear, front and seat; the probe's bake kept beside for the shell's own places
n=$1; shift; W=/home/user/workspace/VR-Poker; D=/tmp/vin33/$n; O=/tmp/mouth-proof/vin33/$n/trace; mkdir -p $O $D/b
for f in "$@"; do
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $D/b/plain.rough.$f.glb > $D/b/plain.$f.note 2>&1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face $f --out $D/b/probe.rough.$f.glb --probe > $D/b/probe2.$f.note 2>&1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier rough --view frontNear,front,seat --serve $D/b/plain.rough.$f.glb --points 6206 --out $O --as $f > $O/log.$f.txt 2>&1) || echo "FAILED trace $f"
done
echo d > /tmp/mi/vtr2.$n.done
