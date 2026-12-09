#!/bin/bash
# SCRATCH cap.sh <commit> <log> <tests...>: onec.sh under a wall cap of 20 minutes (B4804 (2)). If it has not ended by then: ONE print to <log>.stall
# (the log's last line, one ps line each of vitest's node and chromium's gpu process, free memory and disk), then it is stopped and the tree put back.
C=$1; L=$2; rm -f $L.stall $L.capdone; T0=$(date +%s)
bash /tmp/don/onec.sh "$@" & W=$!
until [ -e $L.done ] || [ $(( $(date +%s) - T0 )) -ge 1200 ]; do sleep 3; done
if [ ! -e $L.done ]; then
  { echo "STALL at $(TZ=America/Boise date '+%-I:%M:%S %p'), $(( $(date +%s) - T0 )) s after the start"; echo "log's last line: $(tail -n 1 $L | cut -c1-600)"; echo "log: $(wc -l < $L) lines, $(wc -c < $L) bytes, last written $(TZ=America/Boise date -r $L '+%-I:%M:%S %p')"
    echo "ps (pid stat etime cputime rss-kB %cpu cmd):"; for p in $(pgrep -f "wt26/node_modules/vitest|type=gpu-process|type=renderer --crashpad"); do ps -o pid=,stat=,etime=,cputime=,rss=,pcpu=,cmd= -p $p | cut -c1-150; done
    echo "free memory $(free -m | awk 'NR==2{print $7}') MB, free disk $(df -m /tmp | awk 'NR==2{print $4}') MB"; } > $L.stall
  pkill -TERM -f "wt26/node_modules/vitest"; pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; sleep 3; pkill -9 -f "ms-playwright/chromium|wt26/node_modules/vitest|vite --port"
fi
wait $W 2>/dev/null
echo "CAP $( [ -e $L.stall ] && echo STALLED || echo ended ) after $(( $(date +%s) - T0 )) s; wtJ $(git -C /tmp/wtJ rev-parse --short HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L.capdone
