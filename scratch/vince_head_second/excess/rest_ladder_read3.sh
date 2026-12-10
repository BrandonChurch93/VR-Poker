#!/bin/bash
# rest_ladder_read3.sh -- my own slip found 12:22 PM: rest_ladder.sh's read cut columns_mm.py's lines at 420 characters, so the line "other files
# opened" of column A is cut in every step's file. This reruns column A's tool on two HELD steps (C and P00; no draw, no page) and prints the
# rerun_step lines WHOLE, and A's count lines again as a control (they must be the step files' numbers). Under ulimit -v 3000000, from the clone.
J=/tmp/vh/joinrest; L=/tmp/vh/ladder; CL=/home/user/workspace/VR-Poker; FH=$CL/public/assets/men/vince-head.film.glb; export PYTHONDONTWRITEBYTECODE=1; ulimit -v 3000000; cd $CL || exit 2
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
for N in C P00; do echo "===== step $N $(TZ=America/Boise date '+%-I:%M:%S %p')"
  python3 -B $L/rerun_step.py $L/var/$N/columns_mm.py $FH $J/L_${N}_film $J/L_${N}_rough 2>&1 | grep "^rerun_step\|columns with no upper\|Error\|Traceback"; echo "exit ${PIPESTATUS[0]}"
  echo "the step file's count lines:"; grep "columns with no upper" $L/step_$N.out | cut -c1-60
done
echo "ended $(TZ=America/Boise date '+%-I:%M:%S %p')"
