#!/bin/bash
# SCRATCH q177.sh <merge>: B5141 (1): ONE far run, the far film rows on jx (the joined fit built on the head's film ecafd11e), poses kept in /tmp/g1/poseX, under the cap of 1,200 s (B4804). A stall stops it.
C=$1; rm -f /tmp/s75/q177.done; : > /tmp/s75/q177.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q177.prog; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "far_jx.film start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q177.done; exit 1; }
mkdir -p /tmp/g1/poseX
ENVV="PATH=/tmp/g1/shim:$PATH POSE_OUT=/tmp/g1/poseX DONNIE_FARDOTS_FILM=/tmp/pit/jx.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/far_jx.film.log tests/world.donnie.fardots -t "film, tick"
P "far_jx.film: $(rg -m1 ' Tests ' /tmp/g1/far_jx.film.log) $(cat /tmp/g1/far_jx.film.log.capdone)"
[ -e /tmp/g1/far_jx.film.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q177.done; exit 1; }
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q177.done
