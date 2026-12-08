#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vwind.sh: Vince film, the laugh from the seat and the front: the shell pushed by each point's own winding (--probe-out winding)
D=/tmp/vin33/W4f; O=/tmp/mouth-proof/vin33/W4f/winding; W=/home/user/workspace/VR-Poker; mkdir -p $O
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.film.glb --face laugh --out $D/b/probew.film.laugh.glb --probe --probe-out winding > $D/b/probew.film.laugh.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers film --views seat,front --serve $D/b/probew.film.laugh.glb --as laughprobe --out $O > $O/logg.txt 2>&1) || echo FAILED
rm -f $D/b/probew.film.laugh.glb
echo d > /tmp/mi/vwind.done
