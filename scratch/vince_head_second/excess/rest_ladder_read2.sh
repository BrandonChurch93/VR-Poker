#!/bin/bash
# rest_ladder_read2.sh -- said in Report 220: on the six ladder steps' HELD stills and page reads alone (no draw, no page), two more of my readers as
# pushed and UNCHANGED: line 11 by upper_lip_red_row.py (stills alone; bars as written: U1 no more than 4, U2 2.0 to 4.0, U3, U4), and the pale
# band's count by rough_pale_band.py run by rerun_step.py (the step's stills, the step's page pose, film head 4bcaaff2, the export's lights.ts).
# No bar is made, moved or reworded; the pale band has no bar. One after another, each under ulimit -v 3000000, from the clone.
J=/tmp/vh/joinrest; L=/tmp/vh/ladder; CL=/home/user/workspace/VR-Poker; FH=$CL/public/assets/men/vince-head.film.glb; export PYTHONDONTWRITEBYTECODE=1; ulimit -v 3000000; cd $CL || exit 2
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
for N in C P20 P10 P00 B25 B00; do SF=$J/L_${N}_film; SR=$J/L_${N}_rough
  echo "===== step $N"
  echo "== LINE 11: upper_lip_red_row.py"; python3 -B /tmp/vh/ulrow/upper_lip_red_row.py $SF/vince_film_seat_rest.png $SR/vince_rough_seat_rest.png $L/upper_lip_red_row.$N.json ladder_$N 0; echo "exit $?"
  echo "== the pale band: rough_pale_band.py"; t0=$(date +%s); python3 -B $L/rerun_step.py /tmp/vh/band/rough_pale_band.py $FH $SF $SR 2>&1 | grep "^== \|PALE\|BRIGHT\|check:\|^rerun_step\|Error\|Traceback" | cut -c1-420; echo "exit ${PIPESTATUS[0]} in $(( $(date +%s) - t0 )) s"
done
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
