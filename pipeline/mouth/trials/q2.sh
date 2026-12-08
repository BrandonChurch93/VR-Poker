#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q2.sh: after vwnf.sh: (A) the far sheet's control on film (a cut of 30 in the piece, front, widest speech); (B) two more draws of the shell probe on rough WA for
# the lone px (B2139 (5)); (C) Sal's T3 traced for B2139 (3); (D) Sal's tongue trial T4 (st4.sh)
while [ ! -f /tmp/mi/vwnf.done ]; do sleep 5; done
W=/home/user/workspace/VR-Poker; D=/tmp/vin33/WNf; O=/tmp/mouth-proof/vin33/WNf; mkdir -p $O/far30
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.film.glb --face aaWidest --out $D/b/far30.glb --far --cut 30 > $D/b/far30.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers film --views front --serve $D/b/far30.glb --as aaWidestfar --out $O/far30 > $O/far30/logg.txt 2>&1) || echo "FAILED control"
rm -f $D/b/far30.glb
echo "CONTROL film: $(python3 /tmp/mi/farcount.py $O/trace/vince_film_front_aaWidest.json $O/far30/vince_film_front_aaWidestfar.png 3 22155 | cut -c1-420)"
echo A > /tmp/mi/q2.A.done
for k in 2 3; do /tmp/mi/guard.sh || exit 1; /tmp/mi/vprobe.sh rough /tmp/vin33/WA /tmp/mouth-proof/vin33/WA/draw$k /tmp/mi/q2.draw$k.done seat,front laugh smile aaWidest; done
echo B > /tmp/mi/q2.B.done
/tmp/mi/straces.sh /tmp/sal33/T3 /tmp/mouth-proof/sal33/trace film:laugh:26221 rough:laugh:6525 film:speechWidest:26221
echo C > /tmp/mi/q2.C.done
/tmp/mi/st4.sh T4 /tmp/mi/sal.T4.json
echo d > /tmp/mi/q2.done
