#!/bin/bash
# build.sh WHICH: a fresh build by build_hands.py as it lies in the tree, into /tmp/wp/seam/fresh_WHICH; film, then rough; one at a time.
cd /home/user/workspace/VR-Poker; W=$1; O=/tmp/wp/seam/fresh_$W; mkdir -p $O; rm -f /tmp/wp/seam/build_$W.done
echo "head $(git rev-parse HEAD) changed $(git status --short | wc -l) script $(sha256sum pipeline/blender/hands/build_hands.py | cut -c1-16)" > /tmp/wp/seam/build_$W.log
for t in film rough; do s=$(date +%s); nice -n 19 .tools/blender/blender --background --factory-startup --python pipeline/blender/hands/build_hands.py -- --level=$t --side=both --out=$O > /tmp/wp/seam/fresh_$W.$t.log 2>&1
  echo "$t exit $? $(( $(date +%s)-s )) s changed $(git status --short | wc -l)" >> /tmp/wp/seam/build_$W.log; done
find pipeline/blender -name __pycache__ -prune -exec rm -rf {} \; 2>/dev/null; touch /tmp/wp/seam/build_$W.done
