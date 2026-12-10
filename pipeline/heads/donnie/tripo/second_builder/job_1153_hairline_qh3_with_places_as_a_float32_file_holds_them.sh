#!/bin/bash
# job 1153 (second builder; my own list): the rough hairline: the forecast QH3 counted again, then all five bars of 4:12 AM read with the moved places rounded as a float32 file holds them.
# Words pushed before this job. A count in memory alone on the standing rough 0ede6f9a; no head file written; no build.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b31; mkdir -p $G
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $G/hairline_qh3_float32.log
python3 -B hairline_forecast_qh3_with_places_as_a_float32_file_holds_them.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --passes 16 --says "the rough hairline: QH3 counted again, then the bars on the places as a float32 file holds them; a count in memory, no head file written" --out $G/hairline_qh3_float32.json >> $G/hairline_qh3_float32.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/hairline_qh3_float32.log
rm -rf __pycache__
