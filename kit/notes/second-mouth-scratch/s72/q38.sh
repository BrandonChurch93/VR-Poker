#!/bin/bash
# SCRATCH q38.sh <names...>: unit mouth-speech rough rows with each head laid; then lit + mask + parts stills at the widest speech shape, close from the seat, at 769825d7 (pose 0.6, the tree's)
rm -f /tmp/s72/q38.done; C=769825d709f83b6e47d0c60064ce136063d85c6f
for n in "$@"; do rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$n.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
  bash /tmp/don/one.sh $C /tmp/slit/speech_$n.log tests/scene.donnie.mouth-speech -t rough >/dev/null 2>&1; rm -rf /tmp/lay; done
mkdir -p /tmp/s72/aa; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
for n in "$@"; do xvfb-run -a node /tmp/hd/ring_still_front.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/$n.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/s72/aa/${n}_rough.png --face aaWidest --shapes '{"viseme_aa":1,"jawOpen":0.749}' > /tmp/s72/aa/$n.out 2>&1; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s72/q38.done
