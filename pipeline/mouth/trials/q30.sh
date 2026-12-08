#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q30.sh (B2283 (1): Vince is fitted and read on the pair of 85191cf93 from now; q8e.sh, q8f.sh and q23b.sh, on merge 31's heads, were stopped):
#  A  the byte check of fit_mouth.py with width, dome, rise not named (Vince WN on merge 31's rough head must come out sha256 0bda7f1d..., Sal T12 rough bced3470...)
#     and Sal's T15 on rough (fit, stills, rows);
#  B  Vince's fit WN on the new pair, rough and film (fitvin3.sh), with the files' blobs, points and the piece's first point and row;
#  C  rough: the shell's probe, four faces, seat and the three face views, --noChain;
#  D  C5.05's row on the new pair, rough: the fits WN, WS4 and WS7 (c505.sh, c505parts.py);
#  E  rough: three draws of the far sheet + blue body (vface3.sh);
#  F  film: the probe; G film: three draws; then the stills' sha256 side by side.
# Before each step the queue waits while /tmp/mi/hold.draw stands (slot.sh runs one thing of Sal's between two steps) and marks itself busy (draw.busy).
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"; export PFLAGS="--noChain"; W=/home/user/workspace/VR-Poker; V=/tmp/vin85; S=/tmp/mouth-proof/vin85
gate() { rm -f /tmp/mi/draw.busy; echo i > /tmp/mi/draw.idle; while [ -f /tmp/mi/hold.draw ]; do sleep 5; done; rm -f /tmp/mi/draw.idle; echo b > /tmp/mi/draw.busy; /tmp/mi/guard.sh || exit 1; echo "STEP $1 $(date +%H:%M:%S)"; }
probes() { t=$1; D=$([ $t = film ] && echo $V/WNf || echo $V/WN); O=$([ $t = film ] && echo $S/WNf/probe || echo $S/WN/probe); mkdir -p $O $D/b
  for f in aaWidest laugh smile rest; do gate "probe $t $f"
    python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/probe.$t.$f.glb --probe > $D/b/probe.$t.$f.note 2>&1
    (cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views seat,faceFront,faceLeft34,faceRight34 --serve $D/b/probe.$t.$f.glb --as ${f}probe --out $O $VFLAGS $PFLAGS > $O/logg.$t.$f.txt 2>&1) || echo "FAILED probe $t $f"
    rm -f $D/b/probe.$t.$f.glb
    for v in seat faceFront faceLeft34 faceRight34; do echo "PROBE85 $t $v $f: $(python3 /tmp/mi/probepx.py $O/vince_${t}_${v}_${f}probe.png 2>&1 | tr '\n' ' ' | cut -c1-300)"; done
  done; echo $t > /tmp/mi/q30.probe.$t.done; }
draws() { t=$1; D=$([ $t = film ] && echo $V/WNf || echo $V/WN); O=$([ $t = film ] && echo $S/WNf || echo $S/WN)
  for d in 1 2 3; do mkdir -p $O/nc$d $O/trace; [ -e $O/nc$d/trace ] || ln -s $O/trace $O/nc$d/trace
    for f in aaWidest laugh smile rest; do gate "draw $d $t $f"
      /tmp/mi/vface3.sh $t $D $O/nc$d 0 seat,faceFront,faceLeft34,faceRight34 $f | sed "s/^/DRAW85 $d $t: /"
    done; echo $d > /tmp/mi/q30.draw.$t.$d.done
  done
  (cd $O; for f in nc1/farbody/vince_*fb.png; do b=$(basename $f); echo "SHA85 $t $b $(sha256sum $f | cut -c1-12) $(sha256sum nc2/farbody/$b | cut -c1-12) $(sha256sum nc3/farbody/$b | cut -c1-12)"; done); }
# A
gate "A byte check, T15 rough"
echo "BYTES vince WN: $(/tmp/mi/fitvin2.sh /tmp/vin33/chkWN /tmp/mi/vince.WN.json rough | head -1) against $(sha256sum /tmp/vin33/WN/vince-head.rough.glb | cut -c1-64)"
echo "BYTES sal T12: $(/tmp/mi/fitsal9.sh /tmp/sal33/chkT12 /tmp/mi/sal.T12.json rough | head -1) against $(sha256sum /tmp/sal33/T12/sal-head.rough.glb | cut -c1-64)"
rm -rf /tmp/vin33/chkWN /tmp/sal33/chkT12
T=/tmp/mouth-proof/sal33/tongue; n=T15; t=rough
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json $t
python3 -c "
import json; r=json.load(open('/tmp/sal33/$n/sal.$t.json')); print('T15 throughTheFlesh', json.dumps(r.get('throughTheFlesh'))[:300]); print('T15 tongueGroove', json.dumps(r.get('tongueGroove'))[:400])"
gate "A T15 stills"
/tmp/mi/ttrial.sh $n $t laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/ttop.py $T/$n $t $v $f; python3 /tmp/mi/trow3.py $T/$n $t $v $f; python3 /tmp/mi/tlum.py $T/$n $t $v $f; python3 /tmp/mi/plum.py $T/$n $t $v $f; python3 /tmp/mi/tgap.py $T/$n $t $v $f; done; done
echo d > /tmp/mi/q30.A.done
# B
gate "B fit WN on 85191cf93"
echo "FIT85 $(/tmp/mi/fitvin3.sh $V/WN /tmp/mi/vince.WN.json rough | head -1)"; echo "FIT85 rough firstrow: $(python3 /tmp/mi/firstrow.py $V/WN/vince-head.rough.glb)"
gate "B fit WN film"
echo "FIT85 $(/tmp/mi/fitvin3.sh $V/WNf /tmp/mi/vince.WN.json film | head -1)"; echo "FIT85 film firstrow: $(python3 /tmp/mi/firstrow.py $V/WNf/vince-head.film.glb)"
for t in rough film; do D=$([ $t = film ] && echo $V/WNf || echo $V/WN); python3 -c "
import json; r=json.load(open('$D/vince.$t.json')); print('FIT85 $t throughTheFlesh', json.dumps(r.get('throughTheFlesh'))[:300]); print('FIT85 $t after', json.dumps(r.get('after'))[:300])"; done
echo d > /tmp/mi/q30.B.done
# C
probes rough
# D
for n in WN WS4 WS7; do gate "D C5.05 $n on 85191cf93"
  if [ $n = WN ]; then g=$V/WN/vince-head.rough.glb; else /tmp/mi/fitvin3.sh $V/$n /tmp/mi/vince.$n.json rough | sed "s/^/FIT85 $n /"; g=$V/$n/vince-head.rough.glb; fi
  /tmp/mi/c505.sh N85$n $g | sed "s/^/C505 N85$n /"
  python3 /tmp/mi/c505parts.py /tmp/mouth-proof/vin31/N85$n | sed "s/^/C505 N85$n /"
done; echo d > /tmp/mi/q30.D.done
# E
draws rough
# F, G
probes film
draws film
rm -f /tmp/mi/draw.busy; echo i > /tmp/mi/draw.idle
echo d > /tmp/mi/q30.done; echo d > /tmp/mi/q8.done; echo d > /tmp/mi/q7.done
