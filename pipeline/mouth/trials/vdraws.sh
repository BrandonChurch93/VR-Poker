#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vdraws.sh <tier> <draw numbers...>: Vince on the pair of 85191cf93, the far sheet with the blue body, one draw of three a number (queue 30's own step E and G,
# run alone after the queue was stopped by B2330 (6)): four faces, the seat and the three face views, each face under guard.sh. One job at a time: it waits while slot.busy stands.
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"; export PFLAGS="--noChain"   # as queue 30 set them; without them the three face views are not the face's (the first run of draw 2, 2:35 AM, lacked them and was thrown away)
t=$1; shift; V=/tmp/vin85; S=/tmp/mouth-proof/vin85
D=$([ $t = film ] && echo $V/WNf || echo $V/WN); O=$([ $t = film ] && echo $S/WNf || echo $S/WN)
while [ -f /tmp/mi/slot.busy ]; do sleep 5; done; echo b > /tmp/mi/slot.busy
for d in "$@"; do mkdir -p $O/nc$d $O/trace; [ -e $O/nc$d/trace ] || ln -s $O/trace $O/nc$d/trace
  for f in aaWidest laugh smile rest; do /tmp/mi/guard.sh || { echo "GUARD stopped draw $d $t $f"; rm -f /tmp/mi/slot.busy; exit 1; }
    echo "STEP draw $d $t $f $(date +%H:%M:%S)"
    /tmp/mi/vface3.sh $t $D $O/nc$d 0 seat,faceFront,faceLeft34,faceRight34 $f | sed "s/^/DRAW85 $d $t: /"
  done; echo $d > /tmp/mi/q30.draw.$t.$d.done
done
rm -f /tmp/mi/slot.busy; echo d > /tmp/mi/vdraws.$t.done
