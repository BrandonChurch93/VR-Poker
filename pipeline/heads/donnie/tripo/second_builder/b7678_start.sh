#!/usr/bin/env bash
# B7678 4: ONE start, TWO launches in sequence, never two at once, GRANTED by B7678: X1 then X2 (the texts of
# b7678_env.sh), each in its own fresh browser and server, tree /tmp/w/j3, same seat, count and film, as b7649_start.sh.
# Before each launch: pgrep 0, memory available 4,900 MB or more, root 1,640 MB or more, else NOT LAUNCHED and it ends.
# A launch that does not end at 0 ends the start. The tool's own stop rule (1,600 MB) is not changed. No retry.
# The second launch begins ONLY if the first ended at 0 AND drew its still (B7638 4).
# The two launches together do not pass 260 s (B7678 4: a bound with room): each launch's timeout is the lesser of 140 s and what is left of 258 s;
# a launch with under 125 s left is NOT LAUNCHED.
# Run as: timeout 272 bash b7678_start.sh "B7678"
set -u
cd "$(dirname "$0")" || exit 9
RULING="${1:?the ruling that grants it}"
OUT=/dev/shm/s1/b7678; mkdir -p "$OUT"
. ./b7678_env.sh; export RUN_X_RULING="$RULING"
S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
( while :; do echo "$(( $(date +%s) - S0 )) s; $(mem) MB; $(ps -eo rss,comm --sort=-rss | awk 'NR>1&&NR<=4{printf "%s:%d ",$2,$1/1024}')"; sleep 2; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
trap 'kill $WP 2>/dev/null' EXIT
for R in X1 X2; do
  for i in 1 2 3 4 5 6 7 8 9 10; do [ "$(np)" = 0 ] && [ "$(mem)" -ge 4900 ] && break; sleep 1; done
  N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
  echo "$R: before its launch: pgrep $N; memory $M MB; root $ROOT MB; $(( $(date +%s) - S0 )) s"
  if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "$R: NOT LAUNCHED; it ends here"; break; fi
  LEFT=$(( 258 - ( $(date +%s) - S0 ) )); TO=140; [ "$LEFT" -lt "$TO" ] && TO=$LEFT
  if [ "$TO" -lt 125 ]; then echo "$R: $LEFT s left of 258; NOT LAUNCHED; it ends here"; FAIL=6; break; fi
  timeout $TO node one_start_runs_X_then_Y_one_text_each.tool.mjs /tmp/w/j3 "$OUT/$R" film $(( TO - 5 )) night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1
  E=$?; FAIL=$E; echo "$R: exit $E; $(( $(date +%s) - S0 )) s"
  # B7603 3: my paper does not say what the second does when the first stops itself, so the second is NOT BEGUN then.
  if [ "$E" != 0 ]; then echo "$R: its launch did not end at 0; the next is NOT BEGUN (B7603 3)"; break; fi
  if ! ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: drew NO still; the next is NOT BEGUN (B7638 4)"; FAIL=4; break; fi
  echo "$R: still $(ls "$OUT/$R.$R."*.png)"
done
echo "seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB"
exit ${FAIL:-5}
