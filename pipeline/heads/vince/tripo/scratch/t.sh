#!/bin/bash
# test render: front + side at 16 samples, then overlays
cd /home/user/workspace/VR-Poker; W=out/work/vince_head; A=${1:-front}; B=${2:-side}
rm -rf $W/test $W/test_b
(.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render $W/test out/work/vince/vince-body.film.glb 16 $A > $W/test_a.log 2>&1 &)
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render $W/test_b out/work/vince/vince-body.film.glb 16 $B > $W/test_b.log 2>&1
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do [ -f $W/test/shots.json ] && break; sleep 2; done
python3 /tmp/vh/ov.py test test_b; date -u
