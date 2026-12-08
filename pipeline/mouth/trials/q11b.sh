#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q11.sh: after q9.sh's rough part and before q8.sh: (a) fit_mouth.py with the three new knobs off gives WN's rough bytes again (sha256 0bda7f1d...);
# (b) Sal's trial T8 on rough (T6 + tongueFlat + tongueGroove, tongueShade out): fit, plain and mask stills of the laugh and the widest speech, the rows;
# (c) Vince's trial WS on rough (WN + tongueSpread): fit, then the row of B2008 (4) on C5.05 (c505.sh)
while [ ! -f /tmp/mi/q9.rough.done ]; do sleep 5; done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WNchk /home/user/workspace/VR-Poker/pipeline/mouth/fit/trials/vince.WN.json rough; echo "WN was $(sha256sum /tmp/vin33/WN/vince-head.rough.glb | cut -c1-64)"
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T8 /tmp/mi/sal.T8.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh T8 rough laugh speechWidest
D=/tmp/mouth-proof/sal33/tongue
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/T8 rough $v $f; python3 /tmp/mi/tlum.py $D/T8 rough $v $f; python3 /tmp/mi/plum.py $D/T8 rough $v $f; python3 /tmp/mi/tgap.py $D/T8 rough $v $f; done; done
echo d > /tmp/mi/q11.sal.done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitvin2.sh /tmp/vin33/WS /tmp/mi/vince.WS.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/c505.sh WS /tmp/vin33/WS/vince-head.rough.glb
echo d > /tmp/mi/q11.ws.done
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T9 /tmp/mi/sal.T9.json rough
/tmp/mi/guard.sh || exit 1
/tmp/mi/ttrial.sh T9 rough laugh speechWidest
for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/trow3.py $D/T9 rough $v $f; python3 /tmp/mi/tlum.py $D/T9 rough $v $f; python3 /tmp/mi/plum.py $D/T9 rough $v $f; python3 /tmp/mi/tgap.py $D/T9 rough $v $f; done; done
echo d > /tmp/mi/q11.t9.done
echo d > /tmp/mi/q11.done
