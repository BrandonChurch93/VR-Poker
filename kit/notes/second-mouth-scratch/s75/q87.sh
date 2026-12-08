#!/bin/bash
# q87 (B3880 (1)): the dots' rows with the opening as B3880 (1) words it (the test laid from /tmp/lay over f6533e3f), rough then film, one drawing job at a time.
C=f6533e3ff55e22b22302cf2da79bc12e9a1dbd23; rm -f /tmp/s75/q87.done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q87.done; exit 1; }
bash /tmp/don/oneb.sh $C /tmp/slit/fd_new_rough.log tests/world.donnie.fardots -t "rough, tick"
rg -q "4 failed|passed" /tmp/slit/fd_new_rough.log && rg -q "\[fardots\] rough" /tmp/slit/fd_new_rough.log || { echo "ROUGH GAVE NO PRINT $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q87.done; exit 1; }
bash /tmp/don/oneb.sh $C /tmp/slit/fd_new_film.log tests/world.donnie.fardots -t "film, tick"
echo "Q87 DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q87.done
