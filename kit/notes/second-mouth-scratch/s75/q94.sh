#!/bin/bash
# SCRATCH q94.sh: the page's film rows on the landed film (603e5ecab, b48f5f03) and on m4's commit (90de52dc, ac37fba3), one after the other
rm -f /tmp/s75/q94.done
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q94.times
bash /tmp/don/oneb.sh 603e5ecab /tmp/slit/mp_film_landed.log tests/world.donnie.mouthpage -t film; echo "landed done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q94.times
bash /tmp/don/oneb.sh 90de52dc /tmp/slit/mp_film_m4.log tests/world.donnie.mouthpage -t film; echo "m4 done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q94.times
echo done > /tmp/s75/q94.done
