#!/bin/bash
# SCRATCH chain.sh: rr1 on the rough page, then mouth-inside with rr1's file laid; one run at a time.
rm -f /tmp/s108/chain.done
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/s108/rr1.rough.glb" bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s108/page_rr1.rough.log tests/world.donnie.mouthpage -t "rough"
sed 's#D=/tmp/s106;#D=/tmp/s108;#' /tmp/s106/mi2.sh > /tmp/s108/mi2.sh; bash /tmp/s108/mi2.sh "Rr1:bcbbbe7cec31e2bd19432646fd0917d77837c39b:/tmp/s108/rr1.rough.glb"
echo "chain done $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s108/chain.done
