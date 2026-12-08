#!/bin/bash
# q88 (B3891; B3880 (2), (5)): after q87, one drawing job at a time on f6533e3f in /tmp/wtJ:
# (a) samples_read.mjs: the sample counts read from the machine on each tier, the page opened as my tool opens it and as the row opens it;
# (b) the rows of B3880 (2) (the test of /tmp/s75/fardots.rule2.test.ts laid from /tmp/lay), rough only: red first;
# (c) skinalone.mjs: the skin alone over a magenta and a green clear on rough at ticks 40, 71, 100, 125, samples as shipped and off.
C=f6533e3ff55e22b22302cf2da79bc12e9a1dbd23; rm -f /tmp/s75/q88.done; : > /tmp/s75/q88.prog
until [ -s /tmp/s75/q87.done ]; do sleep 3; done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q88.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q88.done; exit 1; }
cp /tmp/far/samples_read.mjs pipeline/mouth/samples_read.mjs
xvfb-run -a node pipeline/mouth/samples_read.mjs --out /tmp/far/samples_read.json --tick 71 > /tmp/far/samples_read.log 2>&1; echo "a exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q88.prog
rm -f pipeline/mouth/samples_read.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
rm -rf /tmp/lay; mkdir -p /tmp/lay/tests /tmp/lay/pipeline/mouth; cp /tmp/s75/fardots.rule2.test.ts /tmp/lay/tests/world.donnie.fardots.test.ts; cp /home/user/workspace/vr-poker/pipeline/mouth/piece_before_skin.py /tmp/lay/pipeline/mouth/
bash /tmp/don/oneb.sh $C /tmp/slit/fd_r2_rough.log tests/world.donnie.fardots -t "rough, tick"; echo "b $(cat /tmp/slit/fd_r2_rough.log.done)" >> /tmp/s75/q88.prog
rm -rf /tmp/lay
cd /tmp/wtJ; git checkout -q --detach $C; cp /tmp/far/skinalone.mjs pipeline/mouth/skinalone.mjs
python3 -B pipeline/mouth/join_variants.py public/assets/men/donnie-head.rough.glb /tmp/far/landed.rough.nopiece.glb nopiece > /tmp/far/landed.rough.nopiece.note 2>&1
xvfb-run -a node pipeline/mouth/skinalone.mjs --tier rough --head /tmp/far/landed.rough.nopiece.glb --out /tmp/far/my/skin_on > /tmp/far/skin_on.log 2>&1; echo "c on exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q88.prog
xvfb-run -a node pipeline/mouth/skinalone.mjs --tier rough --head /tmp/far/landed.rough.nopiece.glb --samples0 --out /tmp/far/my/skin_off > /tmp/far/skin_off.log 2>&1; echo "c off exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q88.prog
rm -f pipeline/mouth/skinalone.mjs; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "Q88 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q88.done
