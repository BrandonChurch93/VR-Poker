#!/bin/bash
# boxz_still.sh <boxz|both> <rough|film> -- ONE run of b4816_still.mjs on a way of the trial part_fall (words and forecast: boxz_b4816_words.txt,
# pushed before this tool existed). The way's lines are written into the export's src/world/lights.ts exactly as part_fall_draw.sh wrote them
# (line 151 downCap 0.42 to 0 for both; line 155 mouthBox z 0.010 to 0.059 for boxz and both), the run is made, the kept copy is put back and the
# blob read again. Stills and json go to /dev/shm/vh_w2/B_<way>_<tier>. Refuses beside another run; no run with root under 1,640 MB; needs the
# copies' link. Nothing is committed anywhere; the clone is not written.
WAY="$1"; TIER="$2"; T=/tmp/vh/tip; F=$T/src/world/lights.ts; K=/dev/shm/vh/lights.ts.part_fall.kept; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/vh_w2
case "$WAY" in boxz|both) ;; *) echo "usage: way"; exit 2;; esac
case "$TIER" in rough|film) ;; *) echo "usage: tier"; exit 2;; esac
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); echo "boxz_still.sh $WAY $TIER | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no run under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $(free -m | awk 'NR==2{print $7}') MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE RUN"; exit 4; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (lp_draw5.sh begin)"; exit 6; }
HEADF=$C/public/assets/men/vince-head.$TIER.glb
B0=$(git hash-object --no-filters $K); [ "$B0" = 100e9233f64047534d45888269ca2980d3b27735 ] && [ "$(git hash-object --no-filters $F)" = "$B0" ] || { echo "THE FILE IS NOT THE KEPT COPY BEFORE THE RUN: kept $B0, the export's $(git hash-object --no-filters $F)"; exit 5; }
export PYTHONDONTWRITEBYTECODE=1
(ulimit -v 3000000; python3 -B - "$WAY" "$K" "$F" <<'PY') || { cp $K $F; echo "NO RUN; the kept copy is put back: $(git hash-object --no-filters $F)"; exit 3; }
import sys
way, K, F = sys.argv[1:4]; L = open(K).read().split("\n"); N = list(L)
cap = ("    downCap: 0.42,", "    downCap: 0,"); box = ("    mouthBox: [0.0, -0.102, 0.010, 0.036, 0.012, 0.018],", "    mouthBox: [0.0, -0.102, 0.059, 0.036, 0.012, 0.018],")
assert L[140] == "  vince: {" and L[150] == cap[0] and L[154] == box[0] and L[155] == "  },", (L[140], L[150], L[154], L[155])
if way == "both": N[150] = cap[1]
N[154] = box[1]
d = [i + 1 for i in range(len(L)) if L[i] != N[i]]; want = {"boxz": [155], "both": [151, 155]}[way]
assert d == want and len(N) == len(L), (d, want)
open(F, "w").write("\n".join(N))
print("way %s: lines of the export's lights.ts that differ from the kept copy: %d %s" % (way, len(d), d))
for i in d: print("    %d: %s   (kept: %s)" % (i, N[i - 1], L[i - 1]))
PY
echo "the export's lights.ts at the run: blob $(git hash-object --no-filters $F) (kept copy $B0) | head given $(git hash-object --no-filters $HEADF) $(stat -c %s $HEADF) B"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$O"; t0=$(date +%s); OUT=$O/B_${WAY}_$TIER; rm -rf "$OUT"; mkdir -p "$OUT"
( cd $T && TMPDIR=$W node /tmp/vh/u2/b4816_still.mjs "$TIER" "$HEADF" "$OUT" > $W/run.log 2>&1 ); ec=$?
echo "run exit $ec in $(( $(date +%s) - t0 )) s"; cat $W/run.log; cp $W/run.log "$OUT/run.log" 2>/dev/null
cp $K $F; A=$(git hash-object --no-filters $F)
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "after: the export's lights.ts blob $A; the kept copy $B0: $([ "$A" = "$B0" ] && echo MET || echo NOT MET) | clone status lines $(git -C $C status --short | wc -l) | exit $ec | root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
exit $ec
