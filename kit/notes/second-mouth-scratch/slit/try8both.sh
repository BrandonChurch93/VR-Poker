#!/bin/bash
# SCRATCH: Donnie's rough mouth rows on 5cc520506 with the oneLight trial heads laid, one after another
rm -f /tmp/slit/try8.done; for n in olh ol1; do bash /tmp/don/try8.sh $n rough; done; echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/try8.done
