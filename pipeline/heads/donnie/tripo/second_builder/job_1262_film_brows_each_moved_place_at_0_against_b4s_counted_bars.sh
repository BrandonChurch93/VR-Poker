#!/bin/bash
# job 1262 (second builder; B6233 (4), after (1) to (3) were mailed at 7:15 AM Dec 11): COUNTS IN MEMORY on the standing film
# ecafd11e: base rule N at share 0.9 held to 3.24 mm; then each of its moved places at 0, the rest as the base; beside b4's
# bars 1, 2, 3, 4, 6 (counted lines), none moved, none reworded. No head file written; NO FILM BYTE changes; no build (B6176 (4));
# bars 5 and 7 and the px over 8 are not read. A count is not a file; it calls nothing MET and places nothing.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b62; mkdir -p $G; L=$G/job_1262.log
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8); main $(git rev-parse HEAD | cut -c1-9), $(git status --short | wc -l) files differing" > $L
python3 -B film_brow_a_factor_for_each_moved_place_against_b4s_counted_bars.py --his /tmp/tripo/his.inframe.glb --in /dev/shm/t/w7.film.glb --record /dev/shm/rr3/st/o2S.film.open.png.record.json --record /dev/shm/rr3/st/o2S.film.open.13.png.record.json --base N:0.9 --cap 3.24 --bar3 357,70 --bar4 3.25 --each-at 0 --says "Dec 11, job 1262, B6233 (4): counts in memory on the standing film ecafd11e; base rule N at share 0.9 held to 3.24 mm; each moved place at 0, the rest as the base; beside b4's counted bars; no head file written; no film byte changes; no build" --out $G/film_brows_each_moved_place_at_0.json > $G/count.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L; grep -c '^SUMMARY' $G/count.log >> $L; grep '^places moved' $G/count.log >> $L; tail -1 $G/count.log | cut -c1-3000 >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
