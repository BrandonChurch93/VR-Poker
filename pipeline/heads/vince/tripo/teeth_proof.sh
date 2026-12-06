#!/usr/bin/env bash
# The teeth and the tongue out of the flesh in his faces (fit_head.py tuck_teeth; tests/faces.head.vince.test.ts):
# the smile of presets.json from the seat at 3x on both tiers, an earlier build beside this commit's, whole and at the mouth.
#   bash pipeline/heads/vince/tripo/teeth_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <folder of the earlier build: vince-head.film.glb, vince-head.rough.glb, fit_head.json> <that build's full commit>
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the earlier build}"; BEFORE_COMMIT="${4:?its commit}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
cp "$BEFORE/vince-head.film.glb" "$BEFORE/vince-head.rough.glb" "$BEFORE/fit_head.json" "$WORK/before/"
FACES="$(python3 -c "
import json, sys
sys.path.insert(0, '$HERE'); import eye_turn
p = json.load(open('pipeline/heads/vince/presets.json')); s = p['more']['smile']
print(json.dumps({'smile': {'shapes': s, 'eyes': eye_turn.turns(s)}}))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/$b/game_smile/$t"
      node src/world/bench/holes.mjs --tier $t --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/$b/game_smile/$t" --faces "$FACES" > "$ROOT/$WORK/$b/game_smile/$t.log" 2>&1
    done
  done )
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and each eyeball is turned by the two angles its eyeLook weights stand for (eye_turn.py); the head bone is not turned or pitched",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 $HERE/pair_teeth.py "$WORK" "$OUT" "$BEFORE_COMMIT" "$FACES"
