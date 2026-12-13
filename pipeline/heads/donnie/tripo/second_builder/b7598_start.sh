#!/usr/bin/env bash
# B7598 4 (iii): the start I would ASK. NOT GRANTED AND NOT RUN when written (parsed by bash -n only).
# ONE command, TWO launches in sequence, never two at once: G4 first, then B2, each text in its own fresh browser and
# server (the tool of B7577, one run each), the texts of b7591_env.sh, tree /tmp/w/j3, same seat, count and film.
# Before each launch: pgrep 0, memory available 4,900 MB or more, root 1,640 MB or more, else NOT LAUNCHED and it ends.
# A watch prints every 2 s: seconds, memory available, the three largest processes by resident memory (name:MB), so a
# fall names its process. The tool's own stop rule (1,600 MB) is not changed. Argument 1: the ruling that grants it.
set -u
cd "$(dirname "$0")" || exit 9
RULING="${1:?the ruling that grants it}"
OUT=/dev/shm/s1/b7598; mkdir -p "$OUT"
. ./b7591_env.sh; export RUN_X_RULING="$RULING"
S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
( while :; do echo "$(( $(date +%s) - S0 )) s; $(mem) MB; $(ps -eo rss,comm --sort=-rss | awk 'NR>1&&NR<=4{printf "%s:%d ",$2,$1/1024}')"; sleep 2; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
trap 'kill $WP 2>/dev/null' EXIT
for R in G4 B2; do
  for i in 1 2 3 4 5 6 7 8 9 10; do [ "$(np)" = 0 ] && [ "$(mem)" -ge 4900 ] && break; sleep 1; done
  N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
  echo "$R: before its launch: pgrep $N; memory $M MB; root $ROOT MB; $(( $(date +%s) - S0 )) s"
  if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "$R: NOT LAUNCHED; it ends here"; break; fi
  timeout 145 node one_start_runs_X_then_Y_one_text_each.tool.mjs /tmp/w/j3 "$OUT/$R" film 140 night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1
  E=$?; echo "$R: exit $E; $(( $(date +%s) - S0 )) s"
  # B7603 3: my paper does not say what the second does when the first stops itself, so the second is NOT BEGUN then.
  if [ "$E" != 0 ]; then echo "$R: its launch did not end at 0; the next is NOT BEGUN (B7603 3)"; break; fi
done
echo "seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB"
