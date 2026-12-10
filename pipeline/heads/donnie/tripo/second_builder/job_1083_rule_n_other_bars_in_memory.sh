#!/bin/bash
# B5849 (3): rule N's other bars counted in memory on the standing rough 0ede6f9a; no head file written; no build.
# The px boxes are b4's own (job 1033): 680,330,925,385 at 26.3 and 562,210,1046,320 at 13.3.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b5; mkdir -p $G/n
cd $S
python3 -B rule_n_other_bars_in_memory.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --box 680,330,925,385 --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --box 562,210,1046,320 --scratch $G/n --says "B5849 (3): rule N's bars 4 (last line), 5 and 6 (px where a moved triangle is drawn) counted in memory on the standing rough 0ede6f9a; no head file written; no build" --out $G/rule_n_other_bars_in_memory_standing_rough.json > $G/rule_n_other_bars.log 2>&1
rm -rf __pycache__
