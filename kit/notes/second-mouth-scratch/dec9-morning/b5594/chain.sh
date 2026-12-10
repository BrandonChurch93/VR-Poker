#!/bin/bash
# SCRATCH chain.sh (B5594 (4)): the rough page on bcbbbe7ce, the base first (the pit row seen red), then cr2; one run at a time.
rm -f /tmp/s106/chain.done
bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s106/page_base.rough.log tests/world.donnie.mouthpage -t "rough"
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/s104/cr2.rough.glb" bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s106/page_cr2.rough.log tests/world.donnie.mouthpage -t "rough"
echo "chain done $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s106/chain.done
