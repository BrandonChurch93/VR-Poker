#!/bin/bash
# SCRATCH pgmany.sh names...: the page row, rough alone, with /tmp/hd/<name>.rough.glb served as his head
rm -f /tmp/slit/pgmany.done
for n in "$@"; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh 5cc5205068ec1dcc4baabf49e4579f2c429a1151 /tmp/slit/pg_$n.log tests/world.donnie.mouthpage -t rough; done
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/pgmany.done
