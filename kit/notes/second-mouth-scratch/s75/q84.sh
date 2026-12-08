#!/bin/bash
# q84 (the lead's B3788 (1)): is the chin's dot on MY heads on MY tree? The far frame (seed 2, night.open, tick 71, the mouth's point at 640,400, 13.3 degrees,
# captions=0), rough, on agent/mouth-inside e0b1b4f52 in /tmp/wtJ, with the carried g1 rough (78be11c8) and the tree's own rough (5d6a8020), each as
# mask, nomask, plain and nopiece (variants.sh), with the tier's 4 samples and with them off; the pose and the things of g1's plain head once.
C=e0b1b4f52ce87881fc38742d2c8d1dce6d88a87b; rm -f /tmp/s75/q84.done; : > /tmp/s75/q84.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q84.prog; }
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q84.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q84.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
A="--man Donnie --tier rough --seed 2 --tick ${FARTICK:-71} --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0"
for n in g1 tree; do
  pl=/tmp/hd/g1.rough.glb; [ $n = tree ] && pl=/tmp/far/tree.rough.glb
  H="mask=/tmp/far/$n.rough.mask.glb,nomask=/tmp/far/$n.rough.nomask.glb,plain=$pl,nopiece=/tmp/far/$n.rough.nopiece.glb"
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs $A --heads "$H" --out /tmp/far/my/$n/on > /tmp/far/q84.$n.on.log 2>&1; P "$n on exit $?"
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs $A --heads "$H" --samples0 --out /tmp/far/my/$n/off > /tmp/far/q84.$n.off.log 2>&1; P "$n off exit $?"
done
xvfb-run -a node pipeline/mouth/far_frame_j.mjs $A --heads "plain=/tmp/hd/g1.rough.glb" --pose --out /tmp/far/my/g1/pose > /tmp/far/q84.g1.pose.log 2>&1; P "g1 pose exit $?"
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q84.done
