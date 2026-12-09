#!/bin/bash
# SCRATCH qfar.sh <merge> <name> <film glb>: ONE far run, the far film rows on the named film head, poses kept in /tmp/g1/pose_<name>, under the cap of 1,200 s (B4804). A stall stops it.
C=$1; N=$2; rm -f /tmp/s75/qfar.$N.done; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/qfar.$N.prog; }; : > /tmp/s75/qfar.$N.prog
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "far_$N.film $(sha256sum $3 | cut -c1-8) start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/qfar.$N.done; exit 1; }
mkdir -p /tmp/g1/pose_$N
ENVV="PATH=/tmp/g1/shim:$PATH POSE_OUT=/tmp/g1/pose_$N DONNIE_FARDOTS_FILM=$3" bash /tmp/don/cap.sh $C /tmp/g1/far_$N.film.log tests/world.donnie.fardots -t "film, tick"
P "far_$N.film: $(rg -m1 ' Tests ' /tmp/g1/far_$N.film.log) $(cat /tmp/g1/far_$N.film.log.capdone)"
[ -e /tmp/g1/far_$N.film.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/qfar.$N.done; exit 1; }
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/qfar.$N.done
