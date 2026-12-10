#!/bin/bash
# SCRATCH chain2.sh: rr2 on the rough page (one draw, B5616 (1)), then mouth-inside with rr2's file laid; one run at a time.
rm -f /tmp/s108/chain2.done
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/s108/rr2.rough.glb" bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s108/page_rr2.rough.log tests/world.donnie.mouthpage -t "rough"
bash /tmp/s108/mi2.sh "Rr2:bcbbbe7cec31e2bd19432646fd0917d77837c39b:/tmp/s108/rr2.rough.glb"
echo "chain done $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s108/chain2.done
