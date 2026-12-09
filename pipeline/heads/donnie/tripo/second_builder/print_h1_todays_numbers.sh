#!/bin/bash
# print_h1_todays_numbers.sh PROOFDIR (trial h1, before its first draw): the two numbers of today that the bars' file leaves UNKNOWN,
# read on the STANDING fitted pair: bar 1 on ss (the closed smile drawn by ss, traced, the mouth's px between the lips) and bar 6
# on gl (the thin pale line px on the skin in the box 712,525 to 845,549, 20 Lum or more over both neighbours across; the
# traces of /tmp/rr/lipb). No kind is built; no head file is changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; O=/tmp/rr/h1; G=$1; mkdir -p $O $G; L=$G/log.txt; cd $D || exit 1
SH='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'; : > $G/jobs.txt
for t in film rough; do echo "w7F.$t.smile.ss|$t|$F/w7.n.$t.glb|ss|26.3|pageSmileDonnie01cede1a|$SH" >> $G/jobs.txt; done
bash second_builder/stills_by_jobs.sh $G/jobs.txt $W 4643; echo "stills exit $?" >> $L
for t in film rough; do
  python3 -B trace_box.py --still $W/w7F.$t.smile.ss.png --glb $F/w7.n.$t.glb --box 710,490,895,550 --out $O/w7.tr.$t.smile.ss.json > $O/w7.tr.$t.smile.ss.log 2>&1; echo "trace ss $t exit $?" >> $L
  python3 -B second_builder/mouths_parts_px_between_the_lips.py --still $W/w7F.$t.smile.ss.png --trace $O/w7.tr.$t.smile.ss.json \
    --says "trial h1, bar 1, today: the standing fitted $t at the page's closed smile drawn by ss, the seat, 26.3" --out $G/h1_today_bar1_standing_${t}_ss.json >> $G/print.txt 2>&1; echo "read bar 1 ss $t exit $?" >> $L
  python3 -B second_builder/thin_pale_line_px_by_part.py --still $W/w7F.$t.smile.png --trace /tmp/rr/lipb/smile.tr.$t.mouth.json --box 712,525,845,549 --over 20 \
    --says "trial h1, bar 6, today: the standing fitted $t at the page's closed smile, gl, the seat, 26.3: thin pale line px in the box left of the slit's end" --out $G/h1_today_bar6_standing_${t}_gl.json >> $G/print.txt 2>&1; echo "read bar 6 $t exit $?" >> $L
done
rm -rf __pycache__ second_builder/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
