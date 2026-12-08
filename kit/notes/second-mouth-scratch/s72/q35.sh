#!/bin/bash
# SCRATCH q35.sh <config: 0.6|0.8> <out dir> <place x,y,z> <fov> <names...>: lit still, the test's mask, parts' picture and the head's axes in the room (ring_still_front.mjs), rough,
# at 769825d7; with 0.8 the faces' b0fb0ddf's two values are laid in config/showcase.json
CFG=$1; O=$2; PL=$3; FOV=$4; shift 4; C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s72/q35.done; exec > /tmp/s72/q35.out 2>&1; mkdir -p $O
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
[ $CFG = 0.8 ] && cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ')"
L=$(cat /tmp/hd/shapes.json)
for h in "$@"; do
  xvfb-run -a node /tmp/hd/ring_still_front.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/$h.rough.glb --place $PL --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $FOV --drawer gl --port 4611 --out $O/${h}_rough.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s72/q35.done
