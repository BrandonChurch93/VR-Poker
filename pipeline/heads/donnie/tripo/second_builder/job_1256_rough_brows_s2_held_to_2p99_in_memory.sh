#!/bin/bash
# job 1256 (second builder; B6233 (2), the lead, 6:54 AM MT, Dec 11: "One more count is allowed, the rule held to 2.99 mm, forecast first.
# No further brow rule after it without the lead's word."): rule s2 of job 1251 with the hold at 2.99 mm in place of 3.0 and NOTHING else
# changed, on the standing rough 0ede6f9a IN MEMORY, by brows_a_rule_by_places_other_bars_in_memory.py as it stands (the tool of job 1253):
# the place tool's counts (the line, bars 1, 2, 3, 6's counted lines), bar 4 by sums and as float32 holds the moves (unrounded), bar 5 by
# the two sent by-part readers, the px where a moved triangle is drawn. Words and a forecast pushed before.
# No head file written; no build; no bar moved; bar 7 and the px over 8 are not read.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b56; mkdir -p $G/n; L=$G/job_1256.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
python3 -B brows_a_rule_by_places_other_bars_in_memory.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --box 680,330,925,385 --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --box 562,210,1046,320 --base N:1.0 --cap 2.99 --rule s2_held_to_2p99=2217:0,2124:0,2180:0,1971:0,2078:0,2013:0,2179:0,2164:0,2113:0,2317:0,2075:0,2112:0,2121:0,2120:2,2122:2,2074:2 --scratch $G/n --says "Dec 11, job 1256: rule s2 of job 1251 with the hold at 2.99 mm, on the standing rough 0ede6f9a in memory; no head file written; no build; no bar moved" --out $G/rough_brows_s2_held_to_2p99_in_memory.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB; /dev/shm scratch $(du -sm $G | cut -f1) MB" >> $L; grep -E '^STEP|^SUMMARY' $G/count.log | cut -c1-260 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
