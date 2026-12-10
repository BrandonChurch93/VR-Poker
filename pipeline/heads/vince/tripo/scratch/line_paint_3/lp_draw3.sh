#!/bin/bash
# lp_draw3.sh begin | j <step> <tier> [<press> <bite>] | end      -- the trial "line paint 3" (the lead's B5968 (3a)); lp_draw.sh with its folder changed, nothing else, the join's rest draws of the made pair.
# begin: copies of the 14 approved pictures into the export /tmp/vh/tip (read from the game tree's checkout; deleted at end), as rest_ladder.sh begin.
# j    : ONE draw: Vince at rest in the export by proofb29f.mjs, join_rest_draw.sh's own command, the made head of <tier> given
#        (/tmp/vh/linepaint3/pair/), stills to /tmp/vh/linepaint3/J_<step>_<tier> (the held /tmp/vh/joinrest/L_* folders are not written). With <press>
#        <bite>: the export's presets.json set to the step for the draw and put back after it, as rest_ladder.sh step. Then, by the files: px that
#        differ from the held still of the placed pair at the same step, inside and outside the mouth box of line_paint.bars.txt (d).
#        Refuses beside another run; empties its scratch first; stops under 1,600 MB on root; prints memory and disk before and after.
# end  : deletes the copies, says the blobs and the trees' status.
T=/tmp/vh/tip; LP=/tmp/vh/linepaint3; L=/tmp/vh/ladder; P=$T/pipeline/heads/vince/presets.json; CL=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; export PYTHONDONTWRITEBYTECODE=1
free_line () { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"; }
busy () { if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi; }
case "$1" in
begin) busy; free_line BEGIN
  echo "the export's presets.json: blob $(git hash-object --no-filters $P); kept beside: $(git hash-object --no-filters $L/presets.orig.json)"
  python3 -B - <<'PY'
import json, os, shutil
G, C = '/tmp/vh/game', '/tmp/vh/tip'; os.makedirs(C + '/references/approved', exist_ok=True); n = 0
for k, v in json.load(open(C + '/config/showcase.json'))['keys'].items():
    assert v['file'].startswith('references/approved/'); shutil.copyfile(G + '/' + v['file'], C + '/' + v['file']); n += 1
print('copies of approved pictures in the export (deleted at end):', len(os.listdir(C + '/references/approved')), 'for', n, 'keys')
PY
  ;;
j) N="$2"; TIER="$3"; PR="$4"; BI="$5"; HEADF=$LP/pair/vince-head.$TIER.glb; OUT=$LP/J_${N}_$TIER; AG=/tmp/vh/joinrest/L_${N}_$TIER; busy
  [ -n "$N" ] && [ -f "$HEADF" ] && [ -d "$T/src" ] && [ -d "$AG" ] || { echo "usage, or the export, the made head or the held step is not there"; exit 2; }
  rf=$(df -BM / | awk 'NR==2{print $4}' | tr -d M); [ "$rf" -ge 1600 ] || { echo "STOP: root free $rf MB is under 1,600"; exit 8; }
  [ "$(git hash-object --no-filters $P)" = "$(git hash-object --no-filters $L/presets.orig.json)" ] || { echo "STOP: the export's presets.json is not as kept"; exit 7; }
  rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"
  free_line "DRAW J-$N $TIER BEFORE"
  if [ -n "$PR" ]; then python3 -B - "$P" "$PR" "$BI" <<'PY'
import json, sys
p, pr, bi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); d = json.load(open(p)); r = d['faces']['rest']
r['mouthPressLeft'] = pr; r['mouthPressRight'] = pr; r['vince_toothpickBite'] = bi; json.dump(d, open(p, 'w'), indent=2); print('   the export\'s copy now says faces.rest =', json.dumps(r))
PY
  fi
  echo "draw J-$N: tier $TIER | head given $(git hash-object --no-filters "$HEADF") $(stat -c %s "$HEADF") B ($HEADF) | the export's lights.ts $(git hash-object --no-filters $T/src/world/lights.ts), rest.ts $(git hash-object --no-filters $T/src/faces/rest.ts), face.ts $(git hash-object --no-filters $T/src/faces/face.ts) | drawer $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
  t0=$(date +%s); cd $T
  TMPDIR=$W node pipeline/mouth/proofb29f.mjs --man Vince --tiers "$TIER" --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1; ec=$?
  echo "draw exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN $W/draw.log | grep . | tail -8; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
  cp $L/presets.orig.json $P; echo "   presets.json as kept: blob $(git hash-object --no-filters $P) (kept $(git hash-object --no-filters $L/presets.orig.json))"
  for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
  [ -f "$OUT/weights.jsonl" ] && python3 -B - "$OUT/weights.jsonl" "$AG/weights.jsonl" <<'PY'
import json, sys
a = [json.loads(l) for l in open(sys.argv[1])]; b = [json.loads(l) for l in open(sys.argv[2])]
for r in a: print("   laid on the head at %s: tick %s, %s, line %s | shapes not 0: %s | the stick's place mm %s" % (r["cell"].split("/")[-1], r["tick"], r["action"], r["lineId"], json.dumps(r["shapes"]), r.get("toothpickMm")))
print("   the weights laid are the held step's own: %s" % ("YES" if [r["shapes"] for r in a] == [r["shapes"] for r in b] else "NO"))
PY
  [ $ec = 0 ] && python3 -B - "$OUT" "$AG" "$TIER" <<'PY'
import sys, numpy as np
from PIL import Image
a, b, t = sys.argv[1:4]; BOX = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}
for v in ("seat", "close"):
    A = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (a, t, v)).convert("RGB")).astype(int); B = np.asarray(Image.open("%s/vince_%s_%s_rest.png" % (b, t, v)).convert("RGB")).astype(int)
    d = np.abs(A - B).max(2); x0, y0, x1, y1 = BOX[v]; m = np.zeros(d.shape, bool); m[y0:y1 + 1, x0:x1 + 1] = True; ys, xs = np.nonzero(d > 0)
    print("   (d) %s %s against the held still of the placed pair (%s): px that differ OUTSIDE the mouth box x %d..%d, y %d..%d: %d; inside it: %d of %d; the greatest difference %d levels; the px that differ span %s" % (
        t, v, b, x0, x1, y0, y1, int(((d > 0) & ~m).sum()), int(((d > 0) & m).sum()), int(m.sum()), int(d.max()), ("x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())) if len(xs) else "nothing"))
PY
  rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
  echo "game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD); status [$(git -C /tmp/vh/game status --short | tr '\n' ';')] | clone status [$(git -C $CL status --short | tr '\n' ';')] | the export's head files: film $(git hash-object --no-filters $T/public/assets/men/vince-head.film.glb) rough $(git hash-object --no-filters $T/public/assets/men/vince-head.rough.glb)"
  free_line "DRAW J-$N $TIER AFTER"; exit $ec ;;
end) busy; rm -rf $T/references/approved
  echo "the export's presets.json blob $(git hash-object --no-filters $P), kept $(git hash-object --no-filters $L/presets.orig.json) | copies of approved pictures left outside the game tree: $(find /tmp/vh /dev/shm/vh -path '*references/approved*' -type f 2>/dev/null | grep -vc '^/tmp/vh/game/')"
  echo "    clone: HEAD $(git -C $CL rev-parse HEAD), status [$(git -C $CL status --short | tr '\n' ';')] | game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD), status [$(git -C /tmp/vh/game status --short | tr '\n' ';')]"
  free_line END ;;
*) echo "usage"; exit 2 ;;
esac
