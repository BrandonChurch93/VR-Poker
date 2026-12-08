#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q23b.sh (q23.sh with Vince's measure WS7 added before the hold is let go): runs between q8e.sh's probes and its draws (hold.q8b): (1) the byte check of fit_mouth.py with the knobs width, dome and rise not named:
# Vince's WN on rough must come out sha256 0bda7f1d... and Sal's T12 on rough bced3470... again; (2) Sal's trial T15 (the tongue's top: groove to the
# last ring, the ring's upper points lifted in an arch, rise 3.0) on rough: fit, stills, rows.
while [ ! -f /tmp/mi/q8.film.done ]; do sleep 5; done
D=/tmp/mouth-proof/sal33/tongue; t=rough
/tmp/mi/guard.sh || exit 1
echo "BYTES vince WN: $(/tmp/mi/fitvin2.sh /tmp/vin33/chkWN /tmp/mi/vince.WN.json rough | head -1) against $(sha256sum /tmp/vin33/WN/vince-head.rough.glb | cut -c1-64)"
echo "BYTES sal T12: $(/tmp/mi/fitsal9.sh /tmp/sal33/chkT12 /tmp/mi/sal.T12.json rough | head -1) against $(sha256sum /tmp/sal33/T12/sal-head.rough.glb | cut -c1-64)"
rm -rf /tmp/vin33/chkWN /tmp/sal33/chkT12
n=T15
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n /tmp/mi/sal.$n.json $t
grep -h -i "throughTheFlesh" /tmp/sal33/$n/fit.$t.log | head -3 | cut -c1-300
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh $n $t laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/ttop.py $D/$n $t $v $f; python3 /tmp/mi/trow3.py $D/$n $t $v $f; python3 /tmp/mi/tlum.py $D/$n $t $v $f; python3 /tmp/mi/plum.py $D/$n $t $v $f; python3 /tmp/mi/tgap.py $D/$n $t $v $f; done; done
n=WS7
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/$n /tmp/mi/vince.$n.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh $n /tmp/vin33/$n/vince-head.rough.glb
python3 /tmp/mi/c505parts.py /tmp/mouth-proof/vin31/$n
rm -f /tmp/mi/hold.q8b
echo d > /tmp/mi/q23.done
