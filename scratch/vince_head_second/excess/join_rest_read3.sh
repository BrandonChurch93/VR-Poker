#!/bin/bash
# join_rest_read3.sh -- B5938 (2), "the columns" on the join's rest (no draw, no page). columns_mm.py and line12_r2_columns.py hand the still's NAME to
# lips_rest_outline.py as a child and assert the bare rest's row (film 366), so rerun_on.py alone cannot turn them. This script makes, by sed, a copy
# of each in which ONLY the two still names and film's row (366 -> 365, the join's row by lips_line_rest.py's records) are changed, prints the copy's
# diff against the tool as pushed, and runs the copy through rerun_on.py under ulimit -v 3000000. No bar is made, moved or reworded.
J=/tmp/vh/joinrest; export PYTHONDONTWRITEBYTECODE=1; ulimit -v 3000000; cd /home/user/workspace/VR-Poker || exit 2
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
for p in "PLACED public/assets/men/vince-head.film.glb D4_film_placed" "TIP /tmp/vh/tip/public/assets/men/vince-head.film.glb D3_film_tip"; do set -- $p
  mkdir -p $J/var/$1
  for tool in /tmp/vh/excess/columns_mm.py /tmp/vh/why/line12_r2_columns.py; do
    v=$J/var/$1/$(basename $tool)
    sed -e "s#/tmp/vh/lower4/drawB/vince_film_seat_rest.png#$J/$3/vince_film_seat_rest.png#g" -e "s#/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png#$J/D1_rough/vince_rough_seat_rest.png#g" -e 's#LY = {"film": 366, "rough": 365}#LY = {"film": 365, "rough": 365}#' $tool > $v
    echo "===== $1: $(basename $tool) | the copy's lines that differ from the tool as pushed: $(diff $tool $v | grep -c '^>')"; diff $tool $v | grep '^>' | cut -c1-330
    t0=$(date +%s); python3 -B $J/rerun_on.py $v $2 $J/$3/vince_film_seat_rest.png $J/$3/vince_film_close_rest.png 2>&1; echo "exit $? in $(( $(date +%s) - t0 )) s"
  done
done
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
