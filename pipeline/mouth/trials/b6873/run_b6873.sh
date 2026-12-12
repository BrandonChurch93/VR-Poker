#!/usr/bin/env bash
# run_b6873.sh (B6873 (1)): ONE start of grid_b6873.py, ended from outside at 60 s. The print goes to out/grid.out as it comes;
# this runner's own lines (the reads before, the exit, the seconds, the clock, the reads after) go to out/grid_run.out.
# It starts nothing under 1,640 MB free on root, under 1,500 MB of memory available, or over load 4. It makes no still and changes no file
# outside out/.
set -u
cd "$(dirname "$0")" || exit 2
mkdir -p out
R=out/grid_run.out
if [ -e out/grid.out ]; then echo "run_b6873.sh | out/grid.out is there already: NOT STARTED, no second start" | tee -a "$R"; exit 4; fi
root=$(df -m / | awk 'NR==2{print $4}'); mem=$(free -m | awk 'NR==2{print $7}'); load=$(cut -d' ' -f1 /proc/loadavg)
echo "run_b6873.sh | before: root $root MB free, memory $mem MB available, load $load; clock $(TZ=America/Boise date '+%-I:%M:%S %p') MT" | tee "$R"
echo "run_b6873.sh | the tool: grid_b6873.py sha $(sha256sum grid_b6873.py | cut -c1-16), $(wc -l < grid_b6873.py) lines; the lay's tool: ../b6832/px5_b6832.py sha $(sha256sum ../b6832/px5_b6832.py | cut -c1-16)" | tee -a "$R"
if [ "$root" -lt 1640 ] || [ "$mem" -lt 1500 ] || awk -v l="$load" 'BEGIN{exit !(l > 4)}'; then echo "run_b6873.sh | NOT STARTED: a limit is passed" | tee -a "$R"; exit 3; fi
t0=$(date +%s.%N)
timeout -k 5 60 python3 -B grid_b6873.py > out/grid.out 2>&1
ec=$?
t1=$(date +%s.%N)
echo "run_b6873.sh | exit $ec (124 would be the bound of 60 s); seconds $(awk -v a="$t0" -v b="$t1" 'BEGIN{printf "%.2f", b - a}'); lines of the print $(wc -l < out/grid.out); sha of the print $(sha256sum out/grid.out | cut -c1-16)" | tee -a "$R"
echo "run_b6873.sh | after: root $(df -m / | awk 'NR==2{print $4}') MB free; clock $(TZ=America/Boise date '+%-I:%M:%S %p') MT" | tee -a "$R"
exit $ec
