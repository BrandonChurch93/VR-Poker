#!/bin/bash
# SCRATCH gate_scratch.sh <head.rough.glb> <name>: gate_donnie.sh (no bytes row) in /tmp/wtJ at the clone's HEAD with a trial rough head laid; wtJ put back at 4afd7ee6e. Nothing committed.
C=$(git -C /home/user/workspace/vr-poker rev-parse HEAD); cd /tmp/wtJ && git checkout -q --detach $C && git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ
cp $1 public/assets/men/donnie-head.rough.glb
bash /tmp/don/gate_donnie.sh > /tmp/don/gate_$2.out 2>&1; cp /tmp/don/gate_donnie.json /tmp/don/gate_donnie_$2.json
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "GATEDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/don/gate_$2.done
