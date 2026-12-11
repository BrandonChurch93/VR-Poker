#!/bin/bash
# fold2_capped.sh <tool.py> [words...]: from the lead's B6282 (2) on, the ONE way a python read of /root/vince_head_second starts.
# THE GUARD against a bare python3: it refuses (exit 97) when no tool file is named, when the first word begins with "-" (so
# "python3 -" and "python3 -c" cannot pass), or when the file named is missing or empty. It sets the cap itself (ulimit -v
# 3000000), runs python3 -B with stdin shut (/dev/null: a heredoc can never be the program), refuses under 1,640 MB of root
# (exit 96) and when another run stands (exit 9). It prints root, /dev/shm and memory before the run and the exit after.
set -u
t=${1:-}
case "$t" in ""|-*) echo "REFUSED by the guard: no tool file named (a bare python3)"; exit 97;; esac
[ -s "$t" ] || { echo "REFUSED by the guard: $t is not a file with bytes"; exit 97; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
r=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); s=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9)
echo "capped: root $r MB, /dev/shm $s MB, memory $(free -m | awk '/Mem/{print $7}') MB free, $(TZ=America/Boise date '+%-I:%M:%S %p')"
[ "$r" -ge 1640 ] || { echo "REFUSED: root $r MB, no run under 1,640 MB"; exit 96; }
shift; export PYTHONDONTWRITEBYTECODE=1
( ulimit -v 3000000 && exec python3 -B "$t" "$@" < /dev/null ); e=$?
echo "capped: exit $e"; exit $e
