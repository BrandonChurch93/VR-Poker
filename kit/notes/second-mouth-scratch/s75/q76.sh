#!/bin/bash
# q76 (the lead's B3744): the first mouth's far tick (seed 2, night.open, tick 71) on the pair the join carries (fbc3cc5d: rough blob f233a81f, film blob 402b8286),
# rough then film, in /tmp/wtJ at the join's own tree fbc3cc5d (the tree whose night it is); wtJ put back at 4afd7ee6e.
C=${FARTREE:-fbc3cc5d4f8665d14fc70ba468e4941b8058bd89}; rm -f /tmp/s75/q76.done; : > /tmp/s75/q76.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q76.prog; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q76.done; exit 1; }
HAD=$( [ -e pipeline/mouth/far_frame_j.mjs ] && echo 1 ); cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
echo "tree $(git rev-parse HEAD) donnie rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)" > /tmp/far/q76.tree
for t in ${FARTIERS:-rough film}; do
  H="mask=/tmp/far/jn.$t.mask.glb,nomask=/tmp/far/jn.$t.nomask.glb,plain=/tmp/jn2/donnie-head.$t.glb,nonodes=/tmp/far/jn.$t.nonodes.glb,nopiece=/tmp/far/jn.$t.nopiece.glb"
  xvfb-run -a node pipeline/mouth/far_frame_j.mjs --man Donnie --tier $t --heads "$H" --seed 2 --tick 71 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0 --out /tmp/far/out0 > /tmp/far/q76.$t.log 2>&1; P "$t exit $?"
done
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e
echo "ALL stray $(git status --short | wc -l) $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q76.done
