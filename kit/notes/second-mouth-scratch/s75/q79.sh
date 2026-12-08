#!/bin/bash
# q79: after q77's first run (the trial's film under the join's fit): the far frame's prints of B3766 (2)(a) and (3) on rough (about 2 min), then the row of
# B3747 (2) read on the carried film (the tree's own b48f5f03) and on t2 (6bddf9a9), tree 4c7bd8457 with the clone's working test file laid, headShare 0.8, face's front.
until [ -s /tmp/slit/pg_F_TjF08.log.done ] && [ -s /tmp/far/ready79 ]; do sleep 3; done
rm -f /tmp/s75/q79.done; : > /tmp/s75/q79.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q79.prog; }
C=fbc3cc5d4f8665d14fc70ba468e4941b8058bd89; cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q79.done; exit 1; }
cp /tmp/far/far_frame_j.mjs pipeline/mouth/far_frame_j.mjs
A="--man Donnie --tier rough --seed 2 --tick 71 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 640,400 --fovs 13.3 --captions 0"
xvfb-run -a node pipeline/mouth/far_frame_j.mjs $A --heads "mask=/tmp/far/jn.rough.mask.glb,plain=/tmp/jn2/donnie-head.rough.glb" --samples0 --out /tmp/far/out0s > /tmp/far/q79.s0.log 2>&1; P "samples0 exit $?"
xvfb-run -a node pipeline/mouth/far_frame_j.mjs $A --heads "plain=/tmp/jn2/donnie-head.rough.glb,mask=/tmp/far/jn.rough.mask.glb" --things --pose --out /tmp/far/out0t > /tmp/far/q79.t.log 2>&1; P "things exit $?"
rm -f pipeline/mouth/far_frame_j.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; P "far stray $(git status --short | wc -l)"
C=4c7bd8457
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
lay; ENVV="X_NONE=1" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_base08r.log tests/world.donnie.mouthpage -t film; P base08r
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q79.done; exit 1; }
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t2.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_t2F08r.log tests/world.donnie.mouthpage -t film; P t2F08r
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q79.done
