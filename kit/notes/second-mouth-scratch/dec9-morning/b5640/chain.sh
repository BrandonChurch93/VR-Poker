#!/bin/bash
# SCRATCH chain.sh: wt1 on the rough page (ONE draw, B5668), then mouth-inside with wt1's file laid; one run at a time.
rm -f /tmp/s110/chain.done
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/s110/wt1.rough.glb" bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s110/page_wt1.rough.log tests/world.donnie.mouthpage -t "rough"
bash /tmp/s108/mi2.sh "Wt1:bcbbbe7cec31e2bd19432646fd0917d77837c39b:/tmp/s110/wt1.rough.glb"
echo "chain done $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s110/chain.done
