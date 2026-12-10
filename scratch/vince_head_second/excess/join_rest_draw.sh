#!/bin/bash
# join_rest_draw.sh <name> <tier> <head file> [<folder of an earlier draw to count px against>]
# ONE draw of B5938 (2) on the export of the joined tip (/tmp/vh/tip): Vince at rest at my own tick and views, by proofb29f.mjs as on scratch
# (fold_swap/), the page given <head file> in place of his head on <tier> (no file of the export changed). Stills to /tmp/vh/joinrest/<name>;
# the browser's own scratch in shared memory. Refuses beside another run; empties its scratch first; prints memory and disk before and after.
# With a fourth word: counts the px that differ (any channel, any amount) between this draw's two stills and that folder's (the control, X4).
N="$1"; TIER="$2"; HEADF="$3"; AG="$4"; T=/tmp/vh/tip; OUT=/tmp/vh/joinrest/$N; W=/dev/shm/vh_w
[ -n "$N" ] && [ -f "$HEADF" ] && [ -d "$T/src" ] || { echo "usage or the export is not there"; exit 2; }
case "$HEADF" in *references/approved*) echo "no"; exit 2;; esac
if pgrep -f 'chrome|vitest|vite|tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|tar -xz' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
echo "draw $N: tier $TIER | head given $(git hash-object --no-filters "$HEADF") $(stat -c %s "$HEADF") B ($HEADF) | the export's lights.ts $(git hash-object --no-filters $T/src/world/lights.ts), rest.ts $(git hash-object --no-filters $T/src/faces/rest.ts), face.ts $(git hash-object --no-filters $T/src/faces/face.ts) | drawer $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
t0=$(date +%s); cd $T
TMPDIR=$W node pipeline/mouth/proofb29f.mjs --man Vince --tiers "$TIER" --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN $W/draw.log | grep . | tail -8 | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
[ -f "$OUT/weights.jsonl" ] && python3 -B - "$OUT/weights.jsonl" <<'PY'
import json, sys
for l in open(sys.argv[1]):
    r = json.loads(l); print("   laid on the head at %s: tick %s, %s, line %s | shapes not 0: %s | the stick's place mm %s" % (r["cell"].split("/")[-1], r["tick"], r["action"], r["lineId"], json.dumps(r["shapes"]), r.get("toothpickMm")))
PY
if [ -n "$AG" ] && [ $ec = 0 ]; then python3 -B - "$OUT" "$AG" "$TIER" <<'PY'
import sys, numpy as np
from PIL import Image
a, b, t = sys.argv[1:4]
for v in ("seat", "close"):
    A = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (a, t, v)).convert("RGB")).astype(int); B = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (b, t, v)).convert("RGB")).astype(int)
    d = np.abs(A - B).max(2); print("   X4 %s: px that differ %d of %d; the greatest difference %d levels" % (v, int((d > 0).sum()), d.size, int(d.max())))
PY
fi
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD); status [$(git -C /tmp/vh/game status --short | tr '\n' ';')] | clone status [$(git -C /home/user/workspace/VR-Poker status --short | tr '\n' ';')] | the export's head files: film $(git hash-object --no-filters $T/public/assets/men/vince-head.film.glb) rough $(git hash-object --no-filters $T/public/assets/men/vince-head.rough.glb)"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
exit $ec
