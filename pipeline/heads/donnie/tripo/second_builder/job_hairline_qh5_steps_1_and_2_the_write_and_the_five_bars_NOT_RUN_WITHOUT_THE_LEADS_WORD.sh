#!/bin/bash
# NOT RUN. Written at 6:30 PM MT, Dec 10 (from the QH4 file of 5:28 PM, the names changed) so that no time is lost if the lead gives the word; it spends the ONE scratch build (B5770 (3), B5784),
# so it stops at once unless its first argument is the-lead-gave-the-word, and it takes its queue number only then.
# Steps 1 and 2 of ROUGH_HAIRLINE_ONE_BUILD_WORDS_BARS_FORECAST.md for rule QH5:
#   1. THE WRITE: the 36 places of qh4/hairline_qh5_float32.json into a scratch copy of the standing rough (0ede6f9a): /dev/shm/t/qh5.rough.glb.
#      No file of the repo changes; no film byte changes; nothing is named or laid.
#   2. THE FIVE BARS of 4:12 AM read on the written file by the file reader (the reader that read the standing rough red on bar 1, f68e003e8).
# It stops under the disk floor (2,000 MB free on /). Records and logs to /dev/shm/g/b39.
[ "$1" = "the-lead-gave-the-word" ] || { echo "not run: the lead's word is not given"; exit 2; }
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; T=/dev/shm/t; mkdir -p $G; L=$G/hairline_qh5_write_and_bars.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum $T/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8) places $(sha256sum qh4/hairline_qh5_float32.json | cut -c1-8)" > $L
python3 -B hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py --in $T/w7.rough.glb --places qh4/hairline_qh5_float32.json --out $T/qh5.rough.glb --record $G/qh5.rough.written.json --says "the rough hairline: rule QH5's 36 places written into a scratch copy of the standing rough; laid nowhere" >> $L 2>&1 || { echo "write exit $?" >> $L; rm -rf __pycache__; exit 1; }
echo "written $(sha256sum $T/qh5.rough.glb | cut -c1-8) $(wc -c < $T/qh5.rough.glb) B; standing $(wc -c < $T/w7.rough.glb) B" >> $L
python3 -B hairline_five_bars_on_a_written_rough_against_the_standing.py --his /tmp/tripo/his.inframe.glb --in $T/w7.rough.glb --trial $T/qh5.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --says "the rough hairline: the five bars read by the file reader on the written scratch file of rule QH5; laid nowhere" --out $G/hairline_bars_on_qh5.json >> $L 2>&1
echo "bars exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
rm -rf __pycache__
