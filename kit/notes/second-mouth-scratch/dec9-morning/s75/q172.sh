#!/bin/bash
# SCRATCH q172.sh <merge>: B5058 (1): the page's rows on <merge> with the JOINED head files laid on the page by its own knobs (DONNIE_MOUTHPAGE_ROUGH, DONNIE_MOUTHPAGE_FILM):
# rough 6d6ee6fb first (one run), then film db9ba1f1 (one run). One at a time, nothing beside, each under the cap of 1,200 s (B4804); a stall stops the lot.
C=$1; rm -f /tmp/s75/q172.done; : > /tmp/s75/q172.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q172.prog; }
until [ -e /tmp/s75/q171.done ]; do sleep 5; done
R(){ # R <log> <envv> <-t text>
  M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$1 start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q172.done; exit 1; }
  ENVV="$2" bash /tmp/don/cap.sh $C /tmp/g1/$1.log tests/world.donnie.mouthpage -t "$3"
  P "$1: $(rg -m1 ' Tests ' /tmp/g1/$1.log) $(cat /tmp/g1/$1.log.capdone)"
  [ -e /tmp/g1/$1.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q172.done; exit 1; }; }
P "heads rough $(sha256sum /tmp/pit/line.rough.glb | cut -c1-8) film $(sha256sum /tmp/pit/line.film.glb | cut -c1-8)"
R page_line.rough "DONNIE_MOUTHPAGE_ROUGH=/tmp/pit/line.rough.glb" "rough"
R page_line.film "DONNIE_MOUTHPAGE_FILM=/tmp/pit/line.film.glb" "film"
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q172.done
