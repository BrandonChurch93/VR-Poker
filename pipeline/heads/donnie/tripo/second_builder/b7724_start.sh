#!/usr/bin/env bash
# B7724 4: ONE start GRANTED: the mouth-tone test ALONE, once, in the home tree /tmp/w/j3 AS THE PAGE STANDS:
# no preload (NODE_OPTIONS unset), no served copy, the unit project only so no browser is started, no file changed.
# Gates: pgrep 0, memory 4,900 MB or more, root 1,640 MB or more, else NO START (exit 7). A watch reads memory each
# second and ends the run under 1,600 MB. Bound 60 s. No retry.
# Run as: bash b7724_start.sh
set -u
OUT=/dev/shm/s1/b7724; mkdir -p "$OUT"
TREE=/tmp/w/j3; BOUND=60
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
shas() { ( cd "$TREE" && sha256sum src/world/lights.ts tests/scene.donnie.mouth-tone.test.ts pipeline/mouth/paint_tone.py | cut -c1-16 | tr '\n' ' ' ); }
N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
echo "before the start: pgrep $N; memory $M MB; root $ROOT MB; NODE_OPTIONS '${NODE_OPTIONS:-}'"
if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "a gate fails: NO START"; exit 7; fi
SHA0=$(shas); S0=$(date +%s)
( while :; do m=$(mem); echo "$(( $(date +%s) - S0 )) s; $m MB"; if [ "$m" -lt 1600 ]; then echo "STOP RULE at $m MB"; pkill -TERM -f "vitest"; sleep 2; pkill -KILL -f "vitest"; fi; sleep 1; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
cd "$TREE" || exit 9
env -u NODE_OPTIONS timeout -k 5 "$BOUND" node_modules/.bin/vitest run --project unit tests/scene.donnie.mouth-tone.test.ts > "$OUT/vitest.log" 2>&1
E=$?
echo "the run's exit $E; $(( $(date +%s) - S0 )) s"
kill $WP 2>/dev/null; wait $WP 2>/dev/null; sleep 1.5
echo "sha256 of lights.ts, the test, paint_tone.py before: $SHA0"
echo "sha256 of lights.ts, the test, paint_tone.py after:  $(shas)"
echo "the home tree's status $(git -C "$TREE" status --short | wc -l) lines"
echo "least memory $(awk -F'; ' '{print $2+0}' "$OUT/watch.log" | sort -n | head -1) MB; stop rule lines $(grep -c 'STOP RULE' "$OUT/watch.log")"
echo "pgrep after $(np); memory $(mem) MB"
exit $E
