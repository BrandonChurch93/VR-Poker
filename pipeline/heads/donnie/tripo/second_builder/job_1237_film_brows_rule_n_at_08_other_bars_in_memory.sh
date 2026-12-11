#!/bin/bash
# counts in memory from the committed tool on the standing raw film ecafd11e; no head file written; no build; no bar moved
# The px boxes are b4's own (job 1033): 680,330,925,385 at 26.3 and 562,210,1046,320 at 13.3.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b7; mkdir -p $G/n
cd $S
python3 -B rule_n_at_a_share_other_bars_in_memory.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --box 680,330,925,385 --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --box 562,210,1046,320 --scratch $G/n --share 0.8 --cap 3.24 --says "Dec 11: rule N at 0.8 of the gap, each move held to 3.24 mm, as float32 holds it: b4's bars 4 (last line), 5 and 6 (px where a moved triangle is drawn) counted in memory on the standing raw film ecafd11e; no head file written; no build; no film byte changes" --out $G/rule_n_at_08_other_bars_in_memory_standing_film.json > $G/job_1237.log 2>&1
echo "exit $?"
rm -rf __pycache__
