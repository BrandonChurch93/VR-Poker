#!/bin/bash
# job 1244 (second builder; B6186 (5): in memory and on paper alone, words first): COUNTS IN MEMORY of rules on the 8 carrying places of the
# rough hairline (QH4's float32 record, each named place's move times its own factor), each against THE LINE (seat px over 1 mm either way in
# the hairline box, four reads, not more than standing) and the five bars, by
# hairline_a_records_places_with_a_factor_for_each_named_place_against_the_line_and_the_five_bars.py. Words and a forecast pushed before this
# job. On the standing rough 0ede6f9a; the closed QH6 file is NOT read; no head file written; no build; no bar moved.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b44; mkdir -p $G; L=$G/job_1244.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; P=qh4/hairline_qh4_float32.json
A="2509 2550 3909 4124 4134 4179 4222 4247"; RT="2509 3909 4124 4134 4179 4222"; LF="2550 4247"
all() { local o=""; for p in $A; do o="$o$p:$1,"; done; echo "${o%,}"; }
one0() { local o=""; for p in $A; do [ "$p" = "$1" ] && o="$o$p:0," || o="$o$p:0.5,"; done; echo "${o%,}"; }
side() { local o=""; for p in $RT; do o="$o$p:$1,"; done; for p in $LF; do o="$o$p:$2,"; done; echo "${o%,}"; }
R="--rule all_0p5=$(all 0.5) --rule all_0=$(all 0)"; for p in $A; do R="$R --rule only_${p}_at_0_the_rest_0p5=$(one0 $p)"; done
R="$R --rule right_0p25_left_0p5=$(side 0.25 0.5) --rule right_0p5_left_0p25=$(side 0.5 0.25) --rule right_0_left_0p5=$(side 0 0.5) --rule right_0p5_left_0=$(side 0.5 0)"
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) record $(sha256sum $P | cut -c1-8)" > $L
python3 -B hairline_a_records_places_with_a_factor_for_each_named_place_against_the_line_and_the_five_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --places $P $R --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "B6186 (5): rules on the 8 carrying places of QH4, a factor for each place; counts in memory; no file, no build" --out $G/hairline_the_8_places_a_factor_each_against_the_line_and_the_five_bars.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep '^SUMMARY' $G/count.log >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
