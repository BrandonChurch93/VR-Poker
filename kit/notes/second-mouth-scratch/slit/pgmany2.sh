#!/bin/bash
# SCRATCH pgmany.sh names...: the page row, rough alone, with /tmp/hd/<name>.rough.glb served as his head
rm -f /tmp/slit/pgmany2.done
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh f883e76f946b3118529322d2a11866d0a3b7e677 /tmp/slit/pg_$n.log tests/world.donnie.mouthpage -t rough; done
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/pgmany2.done
