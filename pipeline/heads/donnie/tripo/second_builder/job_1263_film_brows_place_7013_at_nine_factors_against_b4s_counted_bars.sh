#!/bin/bash
# job 1263 (second builder; B6233 (4), the count by place, its second step): COUNTS IN MEMORY on the standing film ecafd11e:
# base rule N at share 0.9 held to 3.24 mm (as job 1262), and the ONE place that job 1262 found to clear bar 2 when at 0
# (place 7013, rows 7013 and 8070, his left brow) at the factors 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1 of the base's
# move, the rest as the base; beside b4's counted bars, none moved, none reworded. The tool of job 1262, not changed.
# No head file written; NO FILM BYTE changes; no build (B6176 (4)); bars 5 and 7 and the px over 8 are not read.
# A count is not a file; it calls nothing MET and places nothing.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b63; mkdir -p $G; L=$G/job_1263.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8); main $(git rev-parse HEAD | cut -c1-9), $(git status --short | wc -l) files differing" > $L
R=(); for f in 0.9 0.8 0.7 0.6 0.5 0.4 0.3 0.2 0.1; do R+=(--rule "place 7013 at $f=7013:$f"); done
python3 -B film_brow_a_factor_for_each_moved_place_against_b4s_counted_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --base N:0.9 --cap 3.24 --bar3 357,70 --bar4 3.25 "${R[@]}" --says "Dec 11, job 1263, B6233 (4): counts in memory on the standing film ecafd11e; base rule N at share 0.9 held to 3.24 mm; place 7013 at nine factors of the base's move, the rest as the base; beside b4's counted bars; no head file written; no film byte changes; no build" --out $G/film_brows_place_7013_at_nine_factors.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep '^SUMMARY' $G/count.log | cut -c1-520 >> $L; tail -1 $G/count.log | cut -c1-1500 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
