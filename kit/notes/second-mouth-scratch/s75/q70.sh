#!/bin/bash
# q70: the dark band's cause one step further (reading only): b48f5f03 film and g1's rough at the laugh from his face's front (-0.1291, 1.25, 0.759),
# headShare 0.8 laid, tree c95321faf: the still, the mask, the parts' picture, and the still once for each light of the room alone.
C=1e60236be; rm -f /tmp/s75/q70.done; : > /tmp/s75/q70.prog; mkdir -p /tmp/s77; until [ -s /tmp/s75/q69.done ]; do sleep 3; done

cd /tmp/wtJ && git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
L=$(cat /tmp/hd/shapes.json)
for job in "g1 rough" "g1 film"; do set -- $job
  xvfb-run -a node /tmp/hd/ring_still_lamps5.mjs --root /tmp/wtJ --tier $2 --head /tmp/hd/$1.$2.glb --place -0.1291,1.25,0.759 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/s77/v5_$1_$2.png --face laughPeakA62f --shapes "$L" > /tmp/s77/v5_$1_$2.log 2>&1
  echo "$1 $2 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q70.prog
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q70.done
