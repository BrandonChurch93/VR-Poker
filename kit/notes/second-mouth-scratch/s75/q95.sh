#!/bin/bash
# SCRATCH q95.sh: the far-frame rows on 6111ab0b (m4's film ac37fba3, the cap on clause (c)): film, then rough
rm -f /tmp/s75/q95.done; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q95.times
bash /tmp/don/oneb.sh 6111ab0b /tmp/slit/fd_r4_film.log tests/world.donnie.fardots -t "film, tick"; echo "film done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q95.times
bash /tmp/don/oneb.sh 6111ab0b /tmp/slit/fd_r4_rough.log tests/world.donnie.fardots -t "rough, tick"; echo "rough done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q95.times
echo done > /tmp/s75/q95.done
