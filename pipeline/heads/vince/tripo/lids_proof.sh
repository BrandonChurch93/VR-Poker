#!/usr/bin/env bash
# The lids on his painted line and the eye read near (lead's B1221 (4), B1230 (5), B1231 (1)(b)): from the seat in the
# game's room, his file as it came | the film tier | the rough tier, at 3x at rest (seat_sheet.py) and at 6x at the eye
# the seat sees (pair_lids.py): rest with the balls held at the file's own rest turn (his file stands still; the game's
# gaze turns the balls a little at the still, holes.mjs face.eyesAtRest), the same without their point of light, rest as
# the game's gaze holds the balls, the smile, the laugh's peak
# and both eyeBlinks at 1; and, not shown, the same faces with the balls drawn in one flat colour, from which pair_lids.py
# counts the pixels at which a ball is seen. And the laugh's peak and the scowl at 3x beside a copy of F2's panels
# (faces_sheet.py; lead's B1254 (2)), from the seat as he sits and with the head bone turned toward the seat. The faces'
# weights are tripo.json lidsProof.faces; the look is straight in all of them.
#   bash pipeline/heads/vince/tripo/lids_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <a folder with a copy of F2 as F2.png> [the folder of the hair builder's ear pieces, outside the tree]
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; EARS="${4:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/seat" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
python3 $HERE/rest_far.py "$SRC" "$WORK/shell/vince-head.film.glb" "$WORK/shell/vince-head.rough.glb" "$WORK/far.json" "$WORK/cache" > "$WORK/far.log"
FACES="$(python3 -c "
import json
F = json.load(open('$HERE/tripo.json'))['lidsProof']['faces']; M = json.load(open('$HERE/tripo.json'))['lidsProof']['panel']['turnedToTheSeatMostDeg']
b = {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}; near = ['eye6x']; far = ['seat3x']; turn = {'turnTo': 'player', 'turnMostDeg': M, 'at': far}
held = {'shapes': {}, 'eyesAtRest': True, 'at': near}
print(json.dumps({'rest': {'shapes': {}}, 'rest_no_point': {'shapes': {}, 'eyesMatte': True, 'at': near}, 'rest_held': held, 'rest_held_no_point': {**held, 'eyesMatte': True}, 'rest_held_flat': {**held, 'eyesFlat': True}, 'smile': {'shapes': F['smile'], 'at': near},
                  'laugh': {'shapes': F['laugh']}, 'scowl': {'shapes': F['scowl']}, 'blink': {'shapes': b, 'at': near},
                  'laugh_turned': {'shapes': F['laugh'], **turn}, 'scowl_turned': {'shapes': F['scowl'], **turn},
                  'rest_flat': {'shapes': {}, 'eyesFlat': True, 'at': near}, 'smile_flat': {'shapes': F['smile'], 'eyesFlat': True, 'at': near}, 'laugh_flat': {'shapes': F['laugh'], 'eyesFlat': True, 'at': near},
                  'scowl_flat': {'shapes': F['scowl'], 'eyesFlat': True, 'at': near}, 'blink_flat': {'shapes': b, 'eyesFlat': True, 'at': near}}))")"
EYE="$(python3 -c "
import json; K = json.load(open('$HERE/tripo.json'))['lidsProof']
print('--place2 0,1.2,0.9 --aim2 ' + ','.join(repr(x) for x in K['eyeAimM']) + ' --fov2 ' + repr(K['eyeFovDeg']) + ' --name2 eye6x')")"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  cp "$ROOT/$WORK/shell/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/shell/vince-head.film.glb" public/assets/men/vince-head.film.glb
  # two pages at a time (the two tiers), then his file; --litonly: the lit pictures and nothing counted
  for t in film rough; do
    mkdir -p "$ROOT/$WORK/seat/$t"
    node src/world/bench/holes.mjs --litonly 1 --tier $t --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x $EYE --out "$ROOT/$WORK/seat/$t" --faces "$FACES" > "$ROOT/$WORK/seat/$t.log" 2>&1 &
  done
  wait
  mkdir -p "$ROOT/$WORK/seat/his"
  node src/world/bench/holes.mjs --litonly 1 --tier film --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x $EYE --out "$ROOT/$WORK/seat/his" --faces '{"rest":{"shapes":{}}}' --raw "$SRC" --rawframe "$FRAME" > "$ROOT/$WORK/seat/his.log" 2>&1 )
for t in film rough his; do tt=$t; [ $t = his ] && tt=film; test -f "$WORK/seat/$t/$tt.seat3x.rows.json"; done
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
python3 $HERE/faces_sheet.py "$WORK" "${3:?a folder with a copy of F2 as F2.png, outside references/approved}" "$OUT" "$FACES"
