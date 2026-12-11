#!/bin/bash
# w2_draw.sh <rung> <tier> <kind> -- ONE draw or run of the trial W2 (words and bars: w2_words.txt, pushed before this tool existed).
# rung: s00 | s05 | s10 | s20; tier: rough | film; kind: lines (the two rest stills, close and seat, by part_fall's drawer and cameras) or
# b4816 (ONE run of b4816_still.mjs). It writes the rung's one line into the export's src/world/lights.ts (bar B checked before the draw), draws,
# puts the kept copy back and reads the blob again. Stills go to /dev/shm/vh_w2 (not root); for lines a link /tmp/vh/joinrest/V_<rung>_<tier>
# points at them so the readers of part_fall find them. Refuses beside another run; no draw with root under 1,640 MB; needs the copies' link.
# Nothing is committed anywhere; the clone is not written.
R="$1"; TIER="$2"; KIND="$3"; T=/tmp/vh/tip; F=$T/src/world/lights.ts; K=/dev/shm/vh/lights.ts.part_fall.kept; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/vh_w2; J=/tmp/vh/joinrest
case "$R" in s00|s05|s10|s20) ;; *) echo "usage: rung"; exit 2;; esac
case "$TIER" in rough|film) ;; *) echo "usage: tier"; exit 2;; esac
case "$KIND" in lines|b4816) ;; *) echo "usage: kind"; exit 2;; esac
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); echo "w2_draw.sh $R $TIER $KIND | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $(free -m | awk 'NR==2{print $7}') MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 4; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (lp_draw5.sh begin)"; exit 6; }
HEADF=$C/public/assets/men/vince-head.$TIER.glb
B0=$(git hash-object --no-filters $K); [ "$B0" = 100e9233f64047534d45888269ca2980d3b27735 ] && [ "$(git hash-object --no-filters $F)" = "$B0" ] || { echo "B NOT MET BEFORE THE DRAW: kept copy $B0, the export's file $(git hash-object --no-filters $F)"; exit 5; }
export PYTHONDONTWRITEBYTECODE=1
(ulimit -v 3000000; python3 -B - "$R" "$K" "$F" <<'PY') || { cp $K $F; echo "B NOT MET: no draw; the kept copy is put back: $(git hash-object --no-filters $F)"; exit 3; }
import sys
r, K, F = sys.argv[1:4]; L = open(K).read().split("\n"); N = list(L)
old = '                        "  sgMouthKeep = max(sgMouthKeep, max(step(0.99, vMouthTeeth), step(0.99, vMouthInside)));",'
assert L[1456] == old, L[1456]
S = {"s00": None, "s05": "0.0500", "s10": "0.1000", "s20": "0.2000"}[r]
if S: N[1456] = old[:-2] + " sgMouthKeep = max(sgMouthKeep, %s * (1.0 - smoothstep(0.75, 1.15, length((vHeadRestPos - vec3(0.0, -0.1020, 0.0590)) / vec3(0.0360, 0.0120, 0.0180)))));" % S + '",'
d = [i + 1 for i in range(len(L)) if L[i] != N[i]]; assert d == ([1457] if S else []) and len(N) == len(L), d
open(F, "w").write("\n".join(N))
print("B at the draw: rung %s: lines of the export's lights.ts that differ from the kept copy: %d %s" % (r, len(d), d))
for i in d: print("    %d: %s" % (i, N[i - 1].strip()))
PY
echo "the export's lights.ts at the draw: blob $(git hash-object --no-filters $F) (kept copy $B0) | head given $(git hash-object --no-filters $HEADF) $(stat -c %s $HEADF) B"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$O"; t0=$(date +%s)
if [ "$KIND" = lines ]; then OUT=$O/V_${R}_$TIER; rm -rf "$OUT"; mkdir -p "$OUT"
  ( cd $T && TMPDIR=$W node pipeline/mouth/proofb29f.mjs --man Vince --tiers "$TIER" --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ); ec=$?
  echo "draw exit $ec in $(( $(date +%s) - t0 )) s; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .)"; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
else OUT=$O/B_${R}_$TIER; rm -rf "$OUT"; mkdir -p "$OUT"
  ( cd $T && TMPDIR=$W node /tmp/vh/u2/b4816_still.mjs "$TIER" "$HEADF" "$OUT" > $W/run.log 2>&1 ); ec=$?
  echo "run exit $ec in $(( $(date +%s) - t0 )) s"; cat $W/run.log; cp $W/run.log "$OUT/run.log" 2>/dev/null
fi
cp $K $F; A=$(git hash-object --no-filters $F)
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
if [ "$KIND" = lines ] && [ $ec = 0 ]; then ln -sfn "$OUT" $J/V_${R}_$TIER
  (ulimit -v 3000000; python3 -B - "$OUT" "$J/V_asis_$TIER" "$TIER" <<'PY')
import sys, numpy as np
from PIL import Image
a, b, t = sys.argv[1:4]
for v in ("seat", "close"):
    A = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (a, t, v)).convert("RGB")).astype(int); B = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (b, t, v)).convert("RGB")).astype(int)
    d = np.abs(A - B).max(2); ys, xs = np.nonzero(d); n = int((d > 0).sum())
    s = "px that differ from the kept asis still %d of %d; the greatest difference %d levels" % (n, d.size, int(d.max()))
    if n: s += "; they lie in x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())
    if v == "seat":
        o = d.copy(); o[340:396, 600:691] = 0; s += " | C: px that differ outside x 600..690, y 340..395: %d" % int((o > 0).sum())
    print("   %s: %s" % (v, s))
PY
fi
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "B after: the export's lights.ts blob $A; the kept copy $B0: $([ "$A" = "$B0" ] && echo MET || echo NOT MET) | clone status lines $(git -C $C status --short | wc -l) | exit $ec | root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
exit $ec
