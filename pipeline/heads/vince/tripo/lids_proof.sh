#!/usr/bin/env bash
# The lids on his painted line and the eye read near (lead's B1221 (4), B1230 (5), B1231 (1)(b)): from the seat in the
# game's room, his file as it came | the film tier | the rough tier, at 3x at rest (seat_sheet.py) and at 6x at the eye
# the seat sees (pair_lids.py): rest, rest with the balls drawn without their point of light, the smile of presets.json,
# the laugh's peak and both eyeBlinks at 1; and, not shown, rest, the laugh's peak and the blink with the balls drawn in
# one flat colour, from which pair_lids.py counts the pixels at which a ball is seen.
#   bash pipeline/heads/vince/tripo/lids_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench>
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/seat" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
python3 $HERE/rest_far.py "$SRC" "$WORK/shell/vince-head.film.glb" "$WORK/shell/vince-head.rough.glb" "$WORK/far.json" "$WORK/cache" > "$WORK/far.log"
if [ ! -f "$WORK/laugh.json" ]; then
  ( cd "$GAME" && npx tsx "$ROOT/$HERE/laugh_faces.ts" "$ROOT/$WORK/laugh.json" > "$ROOT/$WORK/laugh.log" 2>&1 )
fi
FACES="$(python3 -c "
import json, sys
sys.path.insert(0, '$HERE'); import eye_turn
K = json.load(open('$HERE/tripo.json'))['lidsProof']
p = json.load(open('pipeline/heads/vince/presets.json')); s = p['more']['smile']
l = dict(json.load(open('$WORK/laugh.json'))['picks']['laughPeak']['shapes']); l['eyeBlinkLeft'] = l['eyeBlinkRight'] = K['laughsPeakEyeBlink']
print(json.dumps({'rest': {'shapes': {}}, 'rest_no_point': {'shapes': {}, 'eyesMatte': True}, 'smile': {'shapes': s, 'eyes': eye_turn.turns(s)},
                  'laugh': {'shapes': l, 'eyes': eye_turn.turns(l)}, 'blink': {'shapes': {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}},
                  'rest_flat': {'shapes': {}, 'eyesFlat': True}, 'laugh_flat': {'shapes': l, 'eyes': eye_turn.turns(l), 'eyesFlat': True}, 'blink_flat': {'shapes': {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}, 'eyesFlat': True}}))")"
EYE="$(python3 -c "
import json; K = json.load(open('$HERE/tripo.json'))['lidsProof']
print('--place2 0,1.2,0.9 --aim2 ' + ','.join(repr(x) for x in K['eyeAimM']) + ' --fov2 ' + repr(K['eyeFovDeg']) + ' --name2 eye6x')")"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  cp "$ROOT/$WORK/shell/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/shell/vince-head.film.glb" public/assets/men/vince-head.film.glb
  for t in film rough; do
    mkdir -p "$ROOT/$WORK/seat/$t"
    node src/world/bench/holes.mjs --tier $t --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x $EYE --out "$ROOT/$WORK/seat/$t" --faces "$FACES" > "$ROOT/$WORK/seat/$t.log" 2>&1
  done
  mkdir -p "$ROOT/$WORK/seat/his"
  node src/world/bench/holes.mjs --tier film --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x $EYE --out "$ROOT/$WORK/seat/his" --faces '{"rest":{"shapes":{}}}' --raw "$SRC" --rawframe "$FRAME" > "$ROOT/$WORK/seat/his.log" 2>&1 )
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit), the head's two files replaced by this build's, and a hook in src/capture/api.ts that hands the tool the page's three.js, its renderer, its scene and its glTF loader",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 $HERE/seat_sheet.py "$WORK" "$OUT"
python3 $HERE/pair_lids.py "$WORK" "$OUT" "$FACES"
