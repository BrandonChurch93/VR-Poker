#!/bin/bash
# SCRATCH q33.sh: the lit still, the test's own mask and the parts' picture by _PART on every draw that carries it (ring_still_mask2.mjs), rough, at 769825d7 as committed: mb (93f15389), L0 (the tree's), n7, t1
until [ -s /tmp/s72/q32.done ]; do sleep 2; done
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/q33.done; exec > /tmp/s72/q33.out 2>&1; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
L=$(cat /tmp/hd/shapes.json)
for h in mb L0 n7 t1; do
  xvfb-run -a node /tmp/hd/ring_still_mask2.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/$h.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/s72/mk/${h}2_rough.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s72/q33.done
