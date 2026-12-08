#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# st4.sh <name> <fit json>: a Sal tongue trial on the pair 9b9243fd7: first T3's rough fitted again with today's fit_mouth.py (the bytes must be T3's), then the trial's
# two tiers, then plain and mask stills of the widest speech and the laugh (ttrial.sh), then the tongue's lum (tlum.py)
n=$1; fj=$2; W=/home/user/workspace/VR-Poker
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/T3chk $W/pipeline/mouth/fit/trials/sal.T3.json rough
echo "T3 as fitted before: $(sha256sum /tmp/sal33/T3/sal-head.rough.glb | cut -c1-64)"
/tmp/mi/guard.sh || exit 1
/tmp/mi/fitsal9.sh /tmp/sal33/$n $fj rough film
for t in rough film; do /tmp/mi/guard.sh || exit 1; /tmp/mi/ttrial.sh $n $t speechWidest laugh; done
for t in film rough; do for f in speechWidest laugh; do for v in front seat; do python3 /tmp/mi/tlum.py /tmp/mouth-proof/sal33/tongue/$n $t $v $f; done; done; done
echo d > /tmp/mi/st4.$n.done
