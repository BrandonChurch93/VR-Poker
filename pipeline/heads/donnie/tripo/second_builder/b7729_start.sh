#!/usr/bin/env bash
# B7729 6: ONE start GRANTED by B7729, as B7718 6's with X2 in the served texts and the watch ended and waited for: the two tests of 5 (i) alone, once, in the home tree /tmp/w/j3 with NO file changed:
# node is preloaded with b7729_x2_on_read.hook.cjs, which hands X1's two texts to whoever READS src/world/lights.ts.
# Before it: each text found ONCE in the file, else NO START (exit 8); pgrep 0, memory 4,900 MB or more, root 1,640 MB or
# more, else NO START (exit 7). A watch reads memory each second and ends the run under 1,600 MB. No retry.
# Run as: BOUND=300 bash b7729_start.sh
set -u
cd "$(dirname "$0")" || exit 9
HOOK="$PWD/b7729_x2_on_read.hook.cjs"; OUT=/dev/shm/s1/b7729; mkdir -p "$OUT"; rm -f "$OUT"/hook.*.log
TREE=/tmp/w/j3; F=$TREE/src/world/lights.ts; BOUND="${BOUND:?the bound in s}"
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
C1=$(grep -cF 'grade: [1.92, 2.48, 2.28],' "$F"); C2=$(grep -cF 'donnie_clay_face: 0.05,' "$F")
echo "the two texts in the file: $C1, $C2"
if [ "$C1" != 1 ] || [ "$C2" != 1 ]; then echo "a text is not found once: NO START"; exit 8; fi
N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
echo "before the start: pgrep $N; memory $M MB; root $ROOT MB"
if [ "$N" != 0 ] || [ "$M" -lt 4900 ] || [ "$ROOT" -lt 1640 ]; then echo "a gate fails: NO START"; exit 7; fi
SHA0=$(sha256sum "$F" | cut -c1-16); S0=$(date +%s)
( while :; do m=$(mem); echo "$(( $(date +%s) - S0 )) s; $m MB"; if [ "$m" -lt 1600 ]; then echo "STOP RULE at $m MB"; pkill -TERM -f "vitest"; sleep 2; pkill -KILL -f "vitest|node_modules/.bin/vite|chrom"; fi; sleep 1; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
cd "$TREE" || exit 9
B7718_TARGET="$F" B7718_LOG="$OUT" NODE_OPTIONS="--require $HOOK" timeout -k 5 "$BOUND" node_modules/.bin/vitest run tests/scene.donnie.mouth-tone.test.ts tests/world.donnie.forehead-r240.browser.test.ts > "$OUT/vitest.log" 2>&1
E=$?
echo "the run's exit $E; $(( $(date +%s) - S0 )) s"
kill $WP 2>/dev/null; wait $WP 2>/dev/null
sleep 1; L=$(np)
if [ "$L" != 0 ]; then echo "left running: $L"; pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | cut -c1-160; pkill -TERM -f "node_modules/.bin/vite|chrom"; sleep 2; pkill -KILL -f "node_modules/.bin/vite|chrom"; sleep 1; fi
echo "the file's sha256 before $SHA0, after $(sha256sum "$F" | cut -c1-16); the home tree's status $(git -C "$TREE" status --short | wc -l) lines"
echo "least memory $(awk -F'; ' '{print $2+0}' "$OUT/watch.log" | sort -n | head -1) MB; stop rule lines $(grep -c 'STOP RULE' "$OUT/watch.log")"
echo "reads handed X2: $(cat "$OUT"/hook.*.log 2>/dev/null | grep -c '"replaced":true'); reads NOT replaced: $(cat "$OUT"/hook.*.log 2>/dev/null | grep -c '"replaced":false')"
echo "pgrep after $(np); memory $(mem) MB"
exit $E
