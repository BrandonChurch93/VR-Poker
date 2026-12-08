#!/bin/bash
# q89 (B3880 (2), (5)): one drawing job at a time on f6533e3f in /tmp/wtJ:
# (a) the rows of B3880 (2) on film (the test of /tmp/s75/fardots.rule2.test.ts laid from /tmp/lay): red first;
# (b) film16.mjs: what film adds over its 16 samples at tick 125.
C=f6533e3ff55e22b22302cf2da79bc12e9a1dbd23; rm -f /tmp/s75/q89.done; : > /tmp/s75/q89.prog
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q89.done; exit 1; }
rm -rf /tmp/lay; mkdir -p /tmp/lay/tests /tmp/lay/pipeline/mouth; cp /tmp/s75/fardots.rule2.test.ts /tmp/lay/tests/world.donnie.fardots.test.ts; cp /home/user/workspace/vr-poker/pipeline/mouth/piece_before_skin.py /tmp/lay/pipeline/mouth/
bash /tmp/don/oneb.sh $C /tmp/slit/fd_r2_film.log tests/world.donnie.fardots -t "film, tick"; echo "a $(cat /tmp/slit/fd_r2_film.log.done)" >> /tmp/s75/q89.prog
rm -rf /tmp/lay
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q89.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C; cp /tmp/far/film16.mjs pipeline/mouth/film16.mjs
xvfb-run -a node pipeline/mouth/film16.mjs --tier film --tick 125 --heads "mask=/tmp/far/treefilm.mask.glb,nomask=/tmp/far/treefilm.nomask.glb" --out /tmp/far/my/film16 > /tmp/far/film16.log 2>&1; echo "b exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q89.prog
rm -f pipeline/mouth/film16.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "Q89 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q89.done
