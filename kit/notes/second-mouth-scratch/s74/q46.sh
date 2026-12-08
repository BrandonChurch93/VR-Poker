#!/bin/bash
# SCRATCH q46.sh: after q45: the lit still, the row file's outline picture and the parts' picture of g1 rough from the face's front at headShare 0.6 (tree as committed), to name the px at x 0 to 14 of the box
rm -f /tmp/s74/q46.done; until [ -s /tmp/s73/q45.done ]; do sleep 3; done
bash /tmp/s72/q35.sh 0.6 /tmp/s74/front06 -0.2230,1.25,0.6227 26.3 g1
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s74/q46.done
