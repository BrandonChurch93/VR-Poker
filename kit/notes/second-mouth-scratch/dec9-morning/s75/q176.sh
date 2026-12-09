#!/bin/bash
# SCRATCH q176.sh <merge>: two prints, no mend, one at a time, each under the cap of 1,200 s (B4804), the page's poses of all four ticks kept by the shim:
# (1) the far film rows on the joined film head /tmp/pit/line.film.glb (poses to /tmp/g1/poseJ); (2) the same on the tree's own head, the pair's (poses to /tmp/g1/poseP). A stall stops the lot.
C=$1; rm -f /tmp/s75/q176.done; : > /tmp/s75/q176.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q176.prog; }
R(){ M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$1 start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q176.done; exit 1; }
  ENVV="PATH=/tmp/g1/shim:$PATH POSE_OUT=$2 $3" bash /tmp/don/cap.sh $C /tmp/g1/$1.log tests/world.donnie.fardots -t "film, tick"
  P "$1: $(rg -m1 ' Tests ' /tmp/g1/$1.log) $(cat /tmp/g1/$1.log.capdone)"
  [ -e /tmp/g1/$1.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q176.done; exit 1; }; }
R far_poseJ.film /tmp/g1/poseJ "DONNIE_FARDOTS_FILM=/tmp/pit/line.film.glb"
R far_poseP.film /tmp/g1/poseP "DONNIE_FARDOTS_FILM=/tmp/pit/fs1.film.glb"
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q176.done
