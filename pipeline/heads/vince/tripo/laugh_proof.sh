#!/usr/bin/env bash
# A face the faces' player gives (lead's B1023 (4): the laugh, the smile, the blink; not posed by hand) on the fitted
# head, beside F2 and from the seat; and, with a folder of an earlier build, jawOpen at 1 from the seat on both builds.
#   bash pipeline/heads/vince/tripo/laugh_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <pick: laughPeak | smile | blink> [samples] [folder of an earlier build: vince-head.film.glb, vince-head.rough.glb, fit_head.json] [that build's full commit]
# Commit the code first: the records name the commit and its count of changes. At most two render processes at a time.
# The sheets are copied to /tmp first; nothing reads references/approved after that. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; PICK="${3:?the pick}"; SAMPLES="${4:-64}"; BEFORE="${5:-}"; BEFORE_COMMIT="${6:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo
mkdir -p "$WORK/shell" "$WORK/stills_$PICK" "$SHEETS" "$OUT"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 pipeline/heads/vince/tripo/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" > "$WORK/shell/build.log"
fi
if [ ! -f "$WORK/laugh.json" ]; then
  ( cd "$GAME" && npx tsx "$ROOT/pipeline/heads/vince/tripo/laugh_faces.ts" "$ROOT/$WORK/laugh.json" > "$ROOT/$WORK/laugh.log" 2>&1 )
fi
$BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/shell/vince-head.film.glb" "$WORK/stills_$PICK" film "$SAMPLES" "$WORK/laugh.json" "$PICK" > "$WORK/stills_$PICK.log" 2>&1 &
JAW='{"jawOpen": {"shapes": {"jawOpen": 1}}}'
FACES="$(python3 -c "
import json, sys
p = json.load(open(sys.argv[1]))['picks'][sys.argv[2]]
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
f = {sys.argv[2]: {'shapes': p['shapes'], 'eyes': eye_turn.turns(p['shapes'])}}
if sys.argv[3]: f['jawOpen'] = {'shapes': {'jawOpen': 1}}
print(json.dumps(f))" "$WORK/laugh.json" "$PICK" "$BEFORE")"
cp pipeline/heads/vince/tripo/holes.mjs "$GAME/src/world/bench/holes.mjs"
seat() { # <folder with the two files> <out folder> <faces>
  cp "$ROOT/$1/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$1/vince-head.film.glb" public/assets/men/vince-head.film.glb
  for t in film rough; do
    mkdir -p "$ROOT/$2/$t"
    node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$2/$t" --faces "$3" > "$ROOT/$2/$t.log" 2>&1
  done
}
if [ -n "$BEFORE" ]; then
  mkdir -p "$WORK/before"; cp "$BEFORE/vince-head.film.glb" "$BEFORE/vince-head.rough.glb" "$BEFORE/fit_head.json" "$WORK/before/"
fi
( cd "$GAME"
  # the game's scene: the two files stand in for the head's files in the scratch worktree only
  seat "$WORK/shell" "$WORK/shell/game_$PICK" "$FACES"
  if [ -n "$BEFORE" ]; then seat "$WORK/before" "$WORK/before/game" "$JAW"; fi )
wait
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by this build's; the shapes are set on the head as given and each eyeball is turned by the two angles its eyeLook weights stand for (eye_turn.py); the head bone is not turned or pitched",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 pipeline/heads/vince/tripo/pair_laugh.py "$WORK" "$SHEETS" "$OUT" "$PICK" ${BEFORE:+"$BEFORE_COMMIT"}
