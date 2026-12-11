#!/bin/bash
# job 1193 (second builder; B6022 (4)): THE FIVE BARS AND BAR 6 READ ON THE BUILT FILE: the readers of the count, on the record that
# a_written_head_files_places_against_the_standing_as_a_record.py made from the built file's own bytes (no row named, factor 1: every row keeps
# the place the built file holds). The built file and the standing film are read, not written. No bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; P=$G/ear_rhf6_built_places.json; n=ear_rhf6_built_five_bars
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/$n.log; exit 3; }
[ -s $P ] && [ -s /dev/shm/t/rhf6.film.glb ] || { echo "not run: no built file or no record of its places" > $G/$n.log; exit 4; }
cd $S; RR="--record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) built $(sha256sum /dev/shm/t/rhf6.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $G/$n.log
python3 -B ear_a_float32_records_places_with_some_rows_moves_times_a_factor_against_the_five_bars.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places $P --points "" --times 1.0 $RR --passes 0 --says "B6022 (4): the five bars on the built film of RHF6, from the places the built file holds" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
n=ear_rhf6_built_bar6
python3 -B px_from_the_seat_toward_his_or_from_it_and_px_over_2_mm_from_his.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places $P $RR --says "B6022 (4): bar 6 on the built film of RHF6, from the places the built file holds" --out $G/$n.json > $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
rm -rf __pycache__
