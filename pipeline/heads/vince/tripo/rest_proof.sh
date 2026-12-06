#!/usr/bin/env bash
# The two sheets of the heads at rest (lead's B1178 (1), B1185 (3)): his file as it came | the film tier | the rough tier,
# once through one camera under one even light (rows front and three-quarter) and once in the game's room from the
# seat at 3x; with how far each tier's rest points lie from his surface.
#   bash pipeline/heads/vince/tripo/rest_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <samples>
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit with a cache folder of their own. At most two render processes at a time (one Blender and one page).
# His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; SAMPLES="${3:?samples}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; BL=.tools/blender/blender
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/rest" "$WORK/seat" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
python3 $HERE/rest_far.py "$SRC" "$WORK/shell/vince-head.film.glb" "$WORK/shell/vince-head.rough.glb" "$WORK/far.json" "$WORK/cache" > "$WORK/far.log"
( $BL --background --factory-startup --python $HERE/rest_stills.py -- "$SRC" "$WORK/rest" his "$SAMPLES" his > "$WORK/rest/his.log" 2>&1
  for t in film rough; do
    $BL --background --factory-startup --python $HERE/rest_stills.py -- "$WORK/shell/vince-head.$t.glb" "$WORK/rest" $t "$SAMPLES" tier > "$WORK/rest/$t.log" 2>&1
  done ) &
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
( cd "$GAME"
  cp "$ROOT/$WORK/shell/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/shell/vince-head.film.glb" public/assets/men/vince-head.film.glb
  for t in film rough; do
    mkdir -p "$ROOT/$WORK/seat/$t"
    node src/world/bench/holes.mjs --tier $t --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/seat/$t" --faces '{"rest":{"shapes":{}}}' > "$ROOT/$WORK/seat/$t.log" 2>&1
  done )
wait   # his file in the page only after Blender has let go of it: the two together do not fit this machine's memory
( cd "$GAME"
  mkdir -p "$ROOT/$WORK/seat/his"
  node src/world/bench/holes.mjs --tier film --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/seat/his" --faces '{"rest":{"shapes":{}}}' --raw "$SRC" --rawframe "$FRAME" > "$ROOT/$WORK/seat/his.log" 2>&1 )
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit), the head's two files replaced by this build's, and a hook in src/capture/api.ts that hands the tool the page's three.js, its renderer, its scene and its glTF loader",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 $HERE/rest_sheet.py "$WORK/rest" "$WORK/far.json" "$OUT" "$NOW"
python3 $HERE/seat_sheet.py "$WORK" "$OUT"
