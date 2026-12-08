#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q8f.sh: q8e.sh's step (b) alone (the probes are done: q8.film.done), with a gate before each tier of each draw: while /tmp/mi/hold.draw stands the next
# tier's draw waits, so that a lot of Sal's can be drawn between two of them (one thing at a time). Three draws of the far sheet + blue body, seat and the
# three face views, rough and film, four faces, --noChain; then the stills' sha256 side by side.
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"; export PFLAGS="--noChain"; W=/home/user/workspace/VR-Poker
while [ ! -f /tmp/mi/q8.film.done ] || [ -f /tmp/mi/hold.q8b ]; do sleep 5; done
for d in 1 2 3; do
  for t in WN WNf; do mkdir -p /tmp/mouth-proof/vin33/$t/nc$d; [ -e /tmp/mouth-proof/vin33/$t/nc$d/trace ] || ln -s /tmp/mouth-proof/vin33/$t/trace /tmp/mouth-proof/vin33/$t/nc$d/trace; done
  while [ -f /tmp/mi/hold.draw ]; do sleep 5; done; rm -f /tmp/mi/draw.idle; echo b > /tmp/mi/draw.busy
  /tmp/mi/vface2.sh rough /tmp/vin33/WN /tmp/mouth-proof/vin33/WN/nc$d 6206 seat,faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest | sed "s/^/DRAW $d rough: /"
  rm -f /tmp/mi/draw.busy; echo i > /tmp/mi/draw.idle
  while [ -f /tmp/mi/hold.draw ]; do sleep 5; done; rm -f /tmp/mi/draw.idle; echo b > /tmp/mi/draw.busy
  /tmp/mi/vface2.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf/nc$d 24524 seat,faceFront,faceLeft34,faceRight34 aaWidest laugh smile rest | sed "s/^/DRAW $d film: /"
  rm -f /tmp/mi/draw.busy; echo i > /tmp/mi/draw.idle
  echo $d > /tmp/mi/q8.draw$d.done
done
for t in WN WNf; do cd /tmp/mouth-proof/vin33/$t; for f in nc1/farbody/vince_*fb.png; do b=$(basename $f); echo "SHA $t $b $(sha256sum $f | cut -c1-12) $(sha256sum nc2/farbody/$b | cut -c1-12) $(sha256sum nc3/farbody/$b | cut -c1-12)"; done; done
echo d > /tmp/mi/q8.done; echo d > /tmp/mi/q7.done
