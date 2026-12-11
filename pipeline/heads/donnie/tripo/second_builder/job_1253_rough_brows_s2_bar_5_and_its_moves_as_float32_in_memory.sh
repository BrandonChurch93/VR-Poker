#!/bin/bash
# job 1253 (second builder; B6221 (5), the first step that is a read in memory): rule s2 of job 1251 on the standing rough 0ede6f9a, IN MEMORY:
# its moves as float32 holds them, counted again against bars 1, 2, 3, 4, 6's counted lines and the line over 1 mm; bar 5 by the two sent
# by-part readers; the px where a moved triangle is drawn. The px boxes are b4's own (job 1033), as job 1083 used them.
# No head file written; no build; no bar moved; bar 7 and the px over 8 are not read.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b53; mkdir -p $G/n; L=$G/job_1253.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB rough $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)" > $L
python3 -B brows_a_rule_by_places_other_bars_in_memory.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.rough.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --box 680,330,925,385 --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --box 562,210,1046,320 --base N:1.0 --cap 3.0 --rule s2=2217:0,2124:0,2180:0,1971:0,2078:0,2013:0,2179:0,2164:0,2113:0,2317:0,2075:0,2112:0,2121:0,2120:2,2122:2,2074:2 --scratch $G/n --says "Dec 11, job 1253: rule s2 of job 1251 on the standing rough 0ede6f9a in memory: as float32 holds its moves, bar 5 by the two sent by-part readers, the px where a moved triangle is drawn; no head file written; no build; no bar moved" --out $G/rough_brows_s2_other_bars_in_memory.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB; /dev/shm scratch $(du -sm $G | cut -f1) MB" >> $L; grep -E '^STEP|^SUMMARY' $G/count.log | cut -c1-260 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
