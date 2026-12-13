#!/usr/bin/env bash
# B7638 3, step one: ONE read of the served text, alone, no browser, no retry. Before: pgrep 0, memory 4,900 MB or
# more, root 1,640 MB or more, else NOT RUN. Run as: timeout 40 bash b7638_read.sh
set -u
cd "$(dirname "$0")" || exit 9
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
echo "before: pgrep $N; memory $M MB; root $ROOT MB"
if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "NOT RUN"; exit 3; fi
S0=$(date +%s)
node b7638_served_text.tool.mjs /tmp/w/j3 /dev/shm/s1/b7638
E=$?
echo "exit $E; seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB"
exit $E
