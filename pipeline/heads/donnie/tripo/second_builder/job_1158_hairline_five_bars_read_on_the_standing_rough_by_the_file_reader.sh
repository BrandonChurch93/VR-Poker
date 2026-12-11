#!/bin/bash
# job 1158 (second builder; my own list, the rough hairline): the five bars of 4:12 AM (none moved) read by the FILE reader on the standing rough
# itself (--trial the standing rough): the row as it stands before any file. Words pushed before this job. No head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b37; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_bars_on_the_standing_rough.log
python3 -B hairline_five_bars_on_a_written_rough_against_the_standing.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --trial /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: the five bars read by the file reader on the standing rough itself; no head file written" --out $G/hairline_bars_on_the_standing_rough.json >> $G/hairline_bars_on_the_standing_rough.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_bars_on_the_standing_rough.log
rm -rf __pycache__
