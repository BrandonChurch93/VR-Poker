#!/bin/bash
# SCRATCH ps1still.sh (B5768), from cfstill.sh: the hold's still (the page's hold shapes, the seat's close eye, 1600 x 900 at 26.3 degrees) of base and cf1 film in
# /tmp/wtJ at bcbbbe7ce, the tree put back after. Then hold_pit_lum.py and wedge_count.py (f0e620d0a) read them. A print; nothing in the clone is touched.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; S=/tmp/s113; rm -f $S/cfstill.done; : > $S/cfstill.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/cfstill.prog; }
M=$(free -m | awk 'NR==2{print $7}'); [ $M -ge 1500 ] || { P "STOPPED memory $M"; echo STOPPED > $S/cfstill.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > $S/cfstill.done; exit 1; }
SH='{"mouthSmileLeft":0.75,"mouthSmileRight":0.75,"cheekSquintLeft":0.5,"cheekSquintRight":0.5,"mouthLowerDownLeft":0.4,"mouthLowerDownRight":0.4,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36,"jawOpen":0.6,"mouthUpperUpLeft":0.22,"mouthUpperUpRight":0.22}'
for n in ${NAMES:-ps1}; do
  timeout 300 xvfb-run -a node /tmp/hold/ring_still_all.mjs --root /tmp/wtJ --tier film --head $S/$n.film.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --face laughHold_k60 --shapes "$SH" --drawer gl --port 4661 --out $S/$n.hold.png > $S/$n.hold.log 2>&1 < /dev/null
  P "still $n exit $? $(sha256sum $S/$n.hold.png 2>/dev/null | cut -c1-8)"
done
pkill -f "vite --port 466" 2>/dev/null
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e
echo "ALL wtJ $(git -C /tmp/wtJ rev-parse --short HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $S/cfstill.done
