#!/bin/bash
# fold2c_row996.sh -- step 4 of fold2c_build_words.txt: row 996 ("at rest none of the mouth's light parts shows between the lips")
# on the made file of the form C build, by /tmp/vh/restteeth/rest_teeth_sum.sh's OWN lines with ONE change: its python part (the
# lines between "python3 -B - <<'PY' || exit 2" and "PY") is written word for word to /dev/shm/fold2c/rt_part.py and run through
# the guard fold2_capped.sh in that line's stead (B6296 (2)). No point is moved ("-"). The gate's tree is put back by the tool's own
# last lines. Nothing may run beside it; no run under 1,640 MB of root. No timeout is touched.
S=/tmp/vh/restteeth/rest_teeth_sum.sh; O=/dev/shm/fold2c; G=/dev/shm/fold2_sheet/fold2_capped.sh; M=$O/vince-head.film.glb
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null || pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: another run stands"; exit 9; fi
disk () { echo "root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory available $(free -m | awk 'NR==2{print $7}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p')"; }
r0=$(df -m / | awk 'NR==2{print $4}'); echo "fold2c_row996.sh | before: $(disk)"; [ "$r0" -ge 1640 ] || { echo "root reads under 1,640 MB: NOT RUN"; exit 4; }
a=$(grep -n "^python3 -B - <<'PY' || exit 2\$" $S | cut -d: -f1); b=$(grep -n '^PY$' $S | cut -d: -f1)
[ "$(echo $a | wc -w)" = 1 ] && [ "$(echo $b | wc -w)" = 1 ] && [ "$a" -lt "$b" ] || { echo "STOP: the python part is not found once ($a | $b)"; exit 2; }
sed -n "$((a + 1)),$((b - 1))p" $S > $O/rt_part.py
{ sed -n "1,$((a - 1))p" $S; echo "bash $G $O/rt_part.py || exit 2"; sed -n "$((b + 1)),\$p" $S; } > $O/rt_sum_guarded.sh
echo "rest_teeth_sum.sh blob $(git hash-object --no-filters $S), $(wc -l < $S) lines; its python part lines $((a + 1)) to $((b - 1)) -> rt_part.py blob $(git hash-object --no-filters $O/rt_part.py); the guarded copy $(wc -l < $O/rt_sum_guarded.sh) lines, blob $(git hash-object --no-filters $O/rt_sum_guarded.sh)"
echo "the copy against the tool, by diff (all of it):"; diff $S $O/rt_sum_guarded.sh | grep -v '^< ' ; echo "   lines of the tool not in the copy: $(diff $S $O/rt_sum_guarded.sh | grep -c '^< ') (the python part and its two fence lines: $((b - a + 1)))"
echo "the made file: $M blob $(git hash-object --no-filters $M), $(stat -c %s $M) B"
s=$(date +%s); bash $O/rt_sum_guarded.sh - $O/row996.log $M > $O/row996.out 2>&1; ec=$?
echo "the guarded copy's exit $ec in $(( $(date +%s) - s )) s | its own print, whole:"; cat $O/row996.out
echo "the log's RT lines, each up to its light count:"; grep -o 'RT [a-z]* | [^|]* | [^|]* | light [0-9]*' $O/row996.log
echo "the log's lines with Tests or Test Files or the row's name:"; grep -E 'Test Files|Tests |light parts shows' $O/row996.log | cut -c1-260
echo "after: $(disk) | game tree status lines $(git -C /tmp/vh/game status --short | wc -l), its film $(git -C /tmp/vh/game hash-object public/assets/men/vince-head.film.glb) | clone status lines $(git -C /home/user/workspace/VR-Poker status --short | wc -l)"
exit $ec
