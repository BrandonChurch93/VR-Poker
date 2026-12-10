#!/bin/bash
# job 1138 (second builder; my own list, the rough hairline): rule QH (Q held: a move not over 1.50 mm, a triangle that turns or comes newly
# against its normals held) on the rough hairline, a count in memory alone on the standing rough 0ede6f9a against the five bars of 4:12 AM,
# not moved; words pushed before this job; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; mkdir -p /dev/shm/g/b22
cd $S
python3 -B hairline_move_arithmetic_held_on_the_rough.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule QH on the rough hairline, a count in memory alone; the standing rough 0ede6f9a; the bars are those of 4:12 AM, not moved; no build" --out /dev/shm/g/b22/hairline_move_arithmetic_held_on_the_rough_standing_rough.json > /dev/shm/g/b22/hairline_held_rough.log 2>&1
echo "exit $?" >> /dev/shm/g/b22/hairline_held_rough.log
rm -rf __pycache__
