#!/bin/bash
# SCRATCH q171.sh <merge>: on the merge itself (the tree's own head files): (1) the page's first film row read again alone (it ended on its own timeout in q170 while a git loop of mine ran beside it; no timeout lengthened);
# (2) the far rows on film; (3) the far rows on rough. One at a time, each under the cap of 1,200 s (B4804); a stall stops the lot.
C=$1; rm -f /tmp/s75/q171.done; : > /tmp/s75/q171.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q171.prog; }
R(){ # R <log> <file> <-t text>
  M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$1 start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q171.done; exit 1; }
  ENVV="" bash /tmp/don/cap.sh $C /tmp/g1/$1.log $2 -t "$3"
  P "$1: $(rg -m1 ' Tests ' /tmp/g1/$1.log) $(cat /tmp/g1/$1.log.capdone)"
  [ -e /tmp/g1/$1.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q171.done; exit 1; }; }
R page_merge.film.row1 tests/world.donnie.mouthpage "film: no dark px stands between"
R far_merge.film tests/world.donnie.fardots "film, tick"
R far_merge.rough tests/world.donnie.fardots "rough, tick"
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q171.done
