#!/bin/bash
# join_rest_read2.sh -- B5938 (2), the second readers on the join's rest (no draw, no page): my reading tools as pushed, UNCHANGED, run by rerun_on.py
# on the join's files, each under ulimit -v 3000000, one after another, from the clone. Two sets:
#   PLACED = film 4bcaaff2 (D4 stills, the clone's film head) + rough D1;  TIP = film ce2108cb (D3 stills, the export's film head) + rough D1
# Read: the columns of the line's row (the 11 luma values lips_line_rest.py already wrote in its records); the stick's count and the mouth's
# counts from the seat (seat_counts.py, stills on its line); the dark run and the gap in mm (lips_gap_mm.py); the pale band (rough_pale_band.py);
# the eye white's rows (eye_white_why.py). No bar is made, moved or reworded. Tools that carry the bare rest's row in their text (film 366) are
# read with that said: lips_gap_mm.py's region is rows 364..369 of the seat, which holds the join's row 365.
J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1; ulimit -v 3000000; cd /home/user/workspace/VR-Poker || exit 2
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
python3 -B - <<'PY'
import json
for s in ("PLACED", "TIP"):
    r = json.load(open("/tmp/vh/joinrest/lips_line_rest.%s.json" % s)); r = r.get("rows", r)
    for t in ("film", "rough"):
        if t in r: print("THE COLUMNS %s %s: the line's row y %s, luma x 637..647: %s | the line's luma (11 middle) %s, the lips beside %s" % (s, t, r[t]["theLinesRowY"], r[t]["theLinesRow11Middle"], r[t]["theLinesLuma11Middle"], r[t]["theLipsBeside11Middle"]))
PY
echo "===== seat_counts.py on D4 (film 4bcaaff2), D3 (film ce2108cb), D1 (rough)"; python3 -B /tmp/vh/partd/seat_counts.py $J/D4_film_placed/vince_film_seat_rest.png $J/D3_film_tip/vince_film_seat_rest.png $J/D1_rough/vince_rough_seat_rest.png; echo "exit $?"
for p in "PLACED public/assets/men/vince-head.film.glb D4_film_placed" "TIP /tmp/vh/tip/public/assets/men/vince-head.film.glb D3_film_tip"; do set -- $p
  for tool in /tmp/vh/band/lips_gap_mm.py /tmp/vh/band/rough_pale_band.py /tmp/vh/eyew/eye_white_why.py; do
    echo "===== $1: $(basename $tool)"; t0=$(date +%s); python3 -B $J/rerun_on.py $tool $2 $J/$3/vince_film_seat_rest.png $J/$3/vince_film_close_rest.png 2>&1; echo "exit $? in $(( $(date +%s) - t0 )) s"
  done
done
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
