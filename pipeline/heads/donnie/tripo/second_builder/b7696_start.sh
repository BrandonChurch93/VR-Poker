#!/usr/bin/env bash
# B7696 4, 5: ONE start GRANTED by B7696: the launches named in RUNS (S1 S2, or S1 S2 S3), in sequence, never two at
# once, each in its own fresh browser and server, tree /tmp/w/j3, same seat, count and film as b7678_start.sh (its copy,
# with the bounds changed). Before each launch: pgrep 0, memory 4,900 MB or more, root 1,640 MB or more, else NOT
# LAUNCHED and it ends. A launch that does not end at 0 or draws no still ends the start. The tool's own stop rule
# (1,600 MB) is not changed. No retry. Bound 123.4 s a launch: each launch's timeout is the lesser of 123 s and what is
# left of BOUND less 2 s (BOUND 246 for two, 370 for three); a launch with under 116 s left is NOT LAUNCHED.
# Run as: RUNS="S1 S2 S3" BOUND=370 timeout 370 bash b7696_start.sh "B7696"
set -u
cd "$(dirname "$0")" || exit 9
RULING="${1:?the ruling that grants it}"
OUT=/dev/shm/s1/b7696; mkdir -p "$OUT"
. ./b7696_env.sh; RUNS="${RUNS:?the runs}"; BOUND="${BOUND:?the bound in s}"; export RUN_X_RULING="$RULING"
S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
( while :; do echo "$(( $(date +%s) - S0 )) s; $(mem) MB; $(ps -eo rss,comm --sort=-rss | awk 'NR>1&&NR<=4{printf "%s:%d ",$2,$1/1024}')"; sleep 2; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
trap 'kill $WP 2>/dev/null' EXIT
for R in $RUNS; do
  for i in 1 2 3 4 5 6 7 8 9 10; do [ "$(np)" = 0 ] && [ "$(mem)" -ge 4900 ] && break; sleep 1; done
  N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
  echo "$R: before its launch: pgrep $N; memory $M MB; root $ROOT MB; $(( $(date +%s) - S0 )) s"
  if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "$R: NOT LAUNCHED; it ends here"; break; fi
  LEFT=$(( BOUND - 2 - ( $(date +%s) - S0 ) )); TO=123; [ "$LEFT" -lt "$TO" ] && TO=$LEFT
  if [ "$TO" -lt 116 ]; then echo "$R: $LEFT s left of the bound; NOT LAUNCHED; it ends here"; FAIL=6; break; fi
  timeout $TO node one_start_runs_X_then_Y_one_text_each.tool.mjs /tmp/w/j3 "$OUT/$R" film $(( TO - 5 )) night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1
  E=$?; FAIL=$E; echo "$R: exit $E; $(( $(date +%s) - S0 )) s"
  # B7603 3: my paper does not say what the second does when the first stops itself, so the second is NOT BEGUN then.
  if [ "$E" != 0 ]; then echo "$R: its launch did not end at 0; the next is NOT BEGUN (B7603 3)"; break; fi
  if ! ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: drew NO still; the next is NOT BEGUN (B7638 4)"; FAIL=4; break; fi
  echo "$R: still $(ls "$OUT/$R.$R."*.png)"
done
echo "seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB"
exit ${FAIL:-5}
