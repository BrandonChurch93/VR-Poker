#!/bin/bash
# (second builder; my own list, the rough hairline): COUNTS IN MEMORY for ONE factor ($1: 0p75, 0p5 or 0p25): QH4 with the 8 places of the
# list by the carrying corner (job 1177: 2509, 2550, 3909, 4124, 4134, 4179, 4222, 4247) shortened by that factor, on its own float32 record
# (made from QH4's float32 places, pushed before): the five bars (as written 4:12 AM, none moved), the px toward his or from it by part, and
# the px by the corner that carries them, each tool unchanged. Words pushed before. Run through the queue by jobs 1178, 1179, 1180.
# On the standing rough 0ede6f9a; no head file written; no build; no bar moved.
case "$1" in 0p75|0p5|0p25) ;; *) echo "name one factor: 0p75, 0p5 or 0p25"; exit 2;; esac
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G
cd $S; t=$1; P=qh4/hairline_qh4_the_8_carrying_places_times_${t}_float32.json; n=hairline_qh4_the_8_carrying_places_times_${t}
R="--record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"; W="QH4 with the 8 places of the list by the carrying corner shortened by ${t}, on its own float32 record; a count in memory, no head file written"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/${n}_five_bars.log
python3 -B hairline_a_records_places_with_some_points_moves_shortened_against_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --points 2509,2550,3909,4124,4134,4179,4222,4247 --times 1 $R --says "$W; times 1 here" --out $G/${n}_five_bars >> $G/${n}_five_bars.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_five_bars.log
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > $G/${n}_px_by_part.log
python3 -B hairline_px_toward_his_or_from_it_by_the_part_of_the_rule.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P --temples 2125,3905,3909,3894,4568,6391,2195,4548 $R --says "$W" --out $G/${n}_px_by_part.json >> $G/${n}_px_by_part.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_px_by_part.log
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p')" > $G/${n}_px_by_the_carrying_corner.log
python3 -B hairline_px_from_his_by_the_corner_that_carries_them.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P $R --says "$W" --out $G/${n}_px_by_the_carrying_corner.json >> $G/${n}_px_by_the_carrying_corner.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_px_by_the_carrying_corner.log
rm -rf __pycache__
