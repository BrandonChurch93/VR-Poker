#!/bin/bash
# After B5849 (4): rule RH (R held: a move not over 1.50 mm, a triangle that turns or comes newly against its normals held) on the
# rough ears, a count in memory alone on the standing rough 0ede6f9a against the bars pushed at 875ce0bc1; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; mkdir -p /dev/shm/g/b5
cd $S
python3 -B ear_move_arithmetic_held_on_a_tier.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule RH on the rough ears, a count in memory alone; the standing rough 0ede6f9a; the bars are those pushed at 875ce0bc1, not moved; no build" --out /dev/shm/g/b5/ear_move_arithmetic_held_on_a_tier_standing_rough.json > /dev/shm/g/b5/ear_held_rough.log 2>&1
rm -rf __pycache__
