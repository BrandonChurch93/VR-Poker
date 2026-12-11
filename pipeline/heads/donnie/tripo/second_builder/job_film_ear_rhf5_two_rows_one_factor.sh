#!/bin/bash
# (second builder; my own list, the film ears) COUNTS IN MEMORY, one factor a run: RHF5's float32 record with the moves of the rows at the
# places of rows 14730 and 14789 multiplied by the factor ($1: 1 | 0p5 | 0); the five bars read from those moves; then, but for the factor 1,
# the seat reader toward his / from his on the record this wrote. Words pushed before. The film ecafd11e is read, not written; no head file
# written; no film byte changes; no build; no bar moved.
case "$1" in 1) F=1.0;; 0p5) F=0.5;; 0) F=0.0;; *) echo "factor?"; exit 2;; esac
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b38; mkdir -p $G; n=ear_rhf5_two_rows_times_$1
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $G/$n.log; exit 3; }
cd $S; RR="--record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum rhf5/ear_rhf5_float32.json | cut -c1-8)" > $G/$n.log
python3 -B ear_a_float32_records_places_with_some_rows_moves_times_a_factor_against_the_five_bars.py --cap 1.00 --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places rhf5/ear_rhf5_float32.json --points 14730,14789 --times $F $RR --passes 0 --says "the film ears: RHF5 with the rows at the places of rows 14730 and 14789 times $F; a count in memory, no head file written, no film byte changes" --out $G/$n.json >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
if [ "$1" != 1 ] && [ -s $G/$n.json ]; then
  python3 -B hairline_px_that_change_from_the_seat_toward_his_or_from_it.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --places $G/$n.json $RR --says "the film ears: RHF5 with the rows at the places of rows 14730 and 14789 times $F; px toward his or from it; a count in memory" --out $G/${n}_px_toward_his.json > $G/${n}_px_toward_his.log 2>&1
  echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/${n}_px_toward_his.log
fi
rm -rf __pycache__
