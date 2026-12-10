#!/bin/bash
# job 1155 (second builder; my own list, the rough hairline): A READ of the forecast QH3: for each seat cell the px that came and went against
# the standing rough and the px that stand beside the 3 mm line. Words pushed before this job. A count in memory alone on the standing rough
# 0ede6f9a; no head file written; no build; no bar named or moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b33; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh3_px.log
python3 -B hairline_forecast_qh3_px_that_came_and_went_and_px_beside_the_3_mm_line.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the rough hairline: a read of the forecast QH3: px that came and went, px beside the 3 mm line; a count in memory, no head file written" --out $G/hairline_qh3_px.json >> $G/hairline_qh3_px.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh3_px.log
rm -rf __pycache__
