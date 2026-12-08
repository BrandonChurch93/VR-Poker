#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q8d.sh (in the place of q8.sh, q7.sh): Vince's trial WN, bar 1 (B2139 (4), B2178 (1), (3)) with B2237 (3)'s flag: the bench's face views are drawn without the
# lamp's pull chain (--noChain), the seat of the same run with it. (0) the flag's own check on one rough run; (a) the shell probe at the seat and the three
# face views, rough then film, four faces; (b) three draws of the far sheet + blue body on seat and face views, rough and film, four faces; the stills' sha256 side by side.
while [ -f /tmp/mi/hold.q8 ]; do sleep 5; done
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"; export PFLAGS="--noChain"; W=/home/user/workspace/VR-Poker
cp $W/pipeline/mouth/proof.mjs /tmp/wt26/pipeline/mouth/proof.mjs
C=/tmp/mouth-proof/vin33/WN/chain; D=/tmp/vin33/WN
/tmp/mi/guard.sh || exit 1
python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.rough.glb --face smile --out $D/b/chain.glb > $D/b/chain.note 2>&1
(cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers rough --views faceLeft34,seat,faceLeft34 --serve $D/b/chain.glb --as chainview --out $C $VFLAGS $PFLAGS > $C/log.view.txt 2>&1) || { echo "FAILED the flag's check"; tail -n 5 $C/log.view.txt; echo f > /tmp/mi/q8.fail; exit 1; }
rm -f $D/b/chain.glb; grep noChain $C/log.view.txt
python3 /tmp/mi/chainrow.py $C/vince_rough_faceLeft34_chainon.png $C/vince_rough_faceLeft34_chainview.png $C/vince_rough_seat_chainoff1.png $C/vince_rough_seat_chainview.png
echo 0 > /tmp/mi/q8.0.done
for t in rough film; do D=$([ $t = film ] && echo /tmp/vin33/WNf || echo /tmp/vin33/WN); O=$([ $t = film ] && echo /tmp/mouth-proof/vin33/WNf/probe || echo /tmp/mouth-proof/vin33/WN/probe); mkdir -p $O
  for f in aaWidest laugh smile rest; do /tmp/mi/guard.sh || exit 1
    python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/probe.$t.$f.glb --probe > $D/b/probe.$t.$f.note 2>&1
    (cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views seat,faceFront,faceLeft34,faceRight34 --serve $D/b/probe.$t.$f.glb --as ${f}probe --out $O $VFLAGS $PFLAGS > $O/logg.$t.$f.txt 2>&1) || echo "FAILED probe $t $f"
    rm -f $D/b/probe.$t.$f.glb
    for v in seat faceFront faceLeft34 faceRight34; do echo "PROBE $t $v $f: $(python3 /tmp/mi/probepx.py $O/vince_${t}_${v}_${f}probe.png 2>&1 | tr '\n' ' ' | cut -c1-600)"; done
  done; echo $t > /tmp/mi/q8.$t.done
done
for d in 1 2 3; do
  for t in WN WNf; do mkdir -p /tmp/mouth-proof/vin33/$t/nc$d; [ -e /tmp/mouth-proof/vin33/$t/nc$d/trace ] || ln -s /tmp/mouth-proof/vin33/$t/trace /tmp/mouth-proof/vin33/$t/nc$d/trace; done
  /tmp/mi/vface2.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN/nc$d 6206 seat,faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest | sed "s/^/DRAW $d rough: /"
  /tmp/mi/vface2.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf/nc$d 24524 seat,faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest | sed "s/^/DRAW $d film: /"
  echo $d > /tmp/mi/q8.draw$d.done
done
for t in WN WNf; do cd /tmp/mouth-proof/vin33/$t; for f in nc1/farbody/vince_*fb.png; do b=$(basename $f); echo "SHA $t $b $(sha256sum $f | cut -c1-12) $(sha256sum nc2/farbody/$b | cut -c1-12) $(sha256sum nc3/farbody/$b | cut -c1-12)"; done; done
echo d > /tmp/mi/q8.done; echo d > /tmp/mi/q7.done
