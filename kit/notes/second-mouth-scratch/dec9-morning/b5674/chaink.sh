#!/bin/bash
# SCRATCH chaink.sh: kc1 built (rough with the piece copy, film made again), then ONE draw on the rough page (B5674 (1)), then mouth-inside with kc1's file laid.
rm -f /tmp/s110/chaink.done
bash /tmp/s108/rr.sh kc1 /tmp/s110/builtk/piece.rough.npz; [ -s /tmp/s108/kc1.rough.glb ] || { echo "NO ROUGH FILE: no draw"; echo stopped > /tmp/s110/chaink.done; exit 1; }
bash /tmp/s104/b4.sh kc1
echo "before the draw: $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk '/Mem/{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')"
[ "$(sha256sum /tmp/s104/kc1.film.glb | cut -c1-8)" = 1b847a62 ] || { echo "FILM DIFFERS: no draw"; echo stopped > /tmp/s110/chaink.done; exit 1; }
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/s108/kc1.rough.glb" bash /tmp/don/cap.sh bcbbbe7cec31e2bd19432646fd0917d77837c39b /tmp/s110/page_kc1.rough.log tests/world.donnie.mouthpage -t "rough"
bash /tmp/s108/mi2.sh "Kc1:bcbbbe7cec31e2bd19432646fd0917d77837c39b:/tmp/s108/kc1.rough.glb"
echo "chain done $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s110/chaink.done
