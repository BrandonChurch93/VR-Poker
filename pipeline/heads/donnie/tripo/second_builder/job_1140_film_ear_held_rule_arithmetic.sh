#!/bin/bash
# job 1140 (second builder; my own list, the film ears): rule RHF (R held: a move not over 1.00 mm, a triangle that turns or comes newly
# against its normals held) on the film ears, a count in memory alone on the standing film ecafd11e against the five bars of 4:20 AM, not
# moved; words pushed before this job; no head file written; no film byte changes; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; mkdir -p /dev/shm/g/b24
cd $S
python3 -B ear_move_arithmetic_held_to_a_named_move_on_a_tier.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "rule RHF on the film ears, a count in memory alone; the standing film ecafd11e; the bars are those of 4:20 AM, not moved; no build; no film byte changes" --out /dev/shm/g/b24/ear_move_arithmetic_held_to_a_named_move_on_a_tier_standing_film.json > /dev/shm/g/b24/ear_held_film.log 2>&1
echo "exit $?" >> /dev/shm/g/b24/ear_held_film.log
rm -rf __pycache__
