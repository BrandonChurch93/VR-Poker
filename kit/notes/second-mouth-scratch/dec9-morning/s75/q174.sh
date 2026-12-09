#!/bin/bash
# SCRATCH q174.sh <merge> <name>: the ONE mend trial of B5077 (3): /tmp/pit/<name>.film.glb laid on the page by its knob: the page's film rows (one run), then the far film rows (one run),
# one at a time, nothing beside, each under the cap of 1,200 s (B4804); a stall stops the lot. Bars written before: /tmp/s75/<name>.bars.txt.
C=$1; N=$2; rm -f /tmp/s75/q174.done; : > /tmp/s75/q174.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q174.prog; }
R(){ # R <log> <envv> <file> <-t text>
  M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$1 start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q174.done; exit 1; }
  ENVV="$2" bash /tmp/don/cap.sh $C /tmp/g1/$1.log $3 -t "$4"
  P "$1: $(rg -m1 ' Tests ' /tmp/g1/$1.log) $(cat /tmp/g1/$1.log.capdone)"
  [ -e /tmp/g1/$1.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q174.done; exit 1; }; }
P "head film $(sha256sum /tmp/pit/$N.film.glb | cut -c1-8)"
R page_$N.film "DONNIE_MOUTHPAGE_FILM=/tmp/pit/$N.film.glb" tests/world.donnie.mouthpage "film"
R far_$N.film "DONNIE_FARDOTS_FILM=/tmp/pit/$N.film.glb" tests/world.donnie.fardots "film, tick"
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q174.done
