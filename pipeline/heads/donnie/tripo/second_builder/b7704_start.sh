#!/usr/bin/env bash
# B7704 4: ONE start GRANTED by B7704: the launches named in RUNS, in sequence, never two at once, each in its own fresh
# browser and server, tree /tmp/w/j3, night.later, seed 3, the seat (b7696_start.sh's copy; tier, bound and tick by run).
#   XR  rough, at rest (tick 190 by the tool's own rule), X1's texts      bound 123 s (rough's time TAKEN as film's)
#   W   film, at rest, the reach 5.0 ALONE, the grade as it stands        bound 123 s (112.2 s kept and a tenth: 123.4)
#   XL  film, at his laugh's hold (tick 3671, line F1.34, action laugh), X1's texts   bound 154 s (140.5 s kept and a tenth: 154.55)
#   XRL rough, at that same tick, X1's texts                              bound 154 s (rough's time TAKEN as film's)
# Sum of the bounds 555.9 s, under 590 s: the four fit. Before each launch: pgrep 0, memory 4,900 MB or more, root
# 1,640 MB or more, else NOT LAUNCHED and it ends. A launch that does not end at 0 or draws no still ends the start.
# The tool's own stop rule (1,600 MB) is not changed. No retry. A launch with under its bound less 7 s left of BOUND
# less 2 s is NOT LAUNCHED. Run as: RUNS="XR W XL XRL" BOUND=555 timeout 555 bash b7704_start.sh "B7704"
set -u
cd "$(dirname "$0")" || exit 9
RULING="${1:?the ruling that grants it}"
OUT=/dev/shm/s1/b7704; mkdir -p "$OUT"
. ./b7704_env.sh; RUNS="${RUNS:?the runs}"; BOUND="${BOUND:?the bound in s}"; export RUN_X_RULING="$RULING"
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
  case $R in XR) TIER=rough; CAP=123; AT=;; W) TIER=film; CAP=123; AT=;; XL) TIER=film; CAP=154; AT=3671;; XRL) TIER=rough; CAP=154; AT=3671;; *) echo "$R: not a run of B7704"; FAIL=7; break;; esac
  LEFT=$(( BOUND - 2 - ( $(date +%s) - S0 ) )); TO=$CAP; [ "$LEFT" -lt "$TO" ] && TO=$LEFT
  if [ "$TO" -lt $(( CAP - 7 )) ]; then echo "$R: $LEFT s left of the bound; NOT LAUNCHED; it ends here"; FAIL=6; break; fi
  AT_TICK=$AT AT_LINE=F1.34 AT_ACTION=laugh timeout $TO node b7704_one_start_at_rest_or_at_a_named_tick.tool.mjs /tmp/w/j3 "$OUT/$R" $TIER $(( TO - 5 )) night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1
  E=$?; FAIL=$E; echo "$R: exit $E; $(( $(date +%s) - S0 )) s"
  # B7603 3: my paper does not say what the second does when the first stops itself, so the second is NOT BEGUN then.
  if [ "$E" != 0 ]; then echo "$R: its launch did not end at 0; the next is NOT BEGUN (B7603 3)"; break; fi
  if ! ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: drew NO still; the next is NOT BEGUN (B7638 4)"; FAIL=4; break; fi
  echo "$R: still $(ls "$OUT/$R.$R."*.png)"
done
echo "seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB"
exit ${FAIL:-5}
