#!/bin/bash
# SCRATCH qpagejx.sh <merge> <name>: a read, no trial: the page's film rows with /tmp/pit/<name>.film.glb laid by the page's knob, ONE run under the cap of 1,200 s (B4804).
C=$1; N=$2; D=/tmp/s75/qpagejx.$N; rm -f $D.done; M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F head $(sha256sum /tmp/pit/$N.film.glb | cut -c1-8)" > $D.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/pit/$N.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/page_$N.film.log tests/world.donnie.mouthpage -t "film"
echo "ALL $(rg -m1 ' Tests ' /tmp/g1/page_$N.film.log) $(cat /tmp/g1/page_$N.film.log.capdone) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
