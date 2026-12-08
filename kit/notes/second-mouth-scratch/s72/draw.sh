#!/bin/bash
# SCRATCH draw.sh (B3399 (1), (6)): after the gate, in /tmp/wtJ at my tip 769825d7: (a) config/showcase.json laid with the faces' b0fb0ddf's two values (headShare 0.8,
# eyeComfortDegrees.yaw 10); 8 stills of the laugh's peak by the page's own draw: L0 (the tree's pair, lowerRowUpAtJawOpenMm 12) and L1 (11), rough and film, close and from the seat;
# (b) the config back as committed (0.6): the lit still, the test's own mask and the parts' picture of the tree's pair, both tiers, for the band's px
until rg -q GATEDONE /tmp/don/gate.out 2>/dev/null; do sleep 3; done
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/done; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo CHECKOUTFAIL > /tmp/s72/done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
python3 - <<'P'
import re
p='config/showcase.json'; s=open(p).read()
s2, n1 = re.subn(r'("headShare"\s*:\s*)[0-9.]+', r'\g<1>0.8', s)
s3, n2 = re.subn(r'("eyeComfortDegrees"\s*:\s*\{[^}]*?"yaw"\s*:\s*)[0-9.]+', r'\g<1>10', s2)
assert n1 == 1 and n2 == 1, (n1, n2); open(p, 'w').write(s3)
P
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) $(rg -o '"eyeComfortDegrees"\s*:\s*\{[^}]*\}' config/showcase.json | tr -d '\n' | cut -c1-120) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s72/draw.log
L=$(cat /tmp/hd/shapes.json)
for t in rough film; do for fov in 26.3 70; do for kind in L0 L1; do
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/$kind.$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov --drawer gl --port 4611 --out /tmp/s72/st/${kind}_${t}_laugh_$fov.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s72/draw.log
  echo "$kind $t laugh $fov $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s72/draw.log
done; done; done
git checkout -q -- config/showcase.json
echo "config back: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ')" >> /tmp/s72/draw.log
for t in rough film; do
  xvfb-run -a node /tmp/hd/ring_still_mask.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/L0.$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/s72/mk/tree_$t.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s72/draw.log
  echo "mask $t $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s72/draw.log
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s72/done
