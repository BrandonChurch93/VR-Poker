#!/usr/bin/env bash
# One face of the faces' player on two builds of the fitted head (an earlier commit's and this one's): beside F2 through
# the proof camera, and from the seat at 3x on both tiers with the head's pitch of that tick on the head bone.
#   bash pipeline/heads/vince/tripo/eyes_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <pick: laughPeak | smile | blink | one of tripo.json proof.ownPicks> <samples> <folder of the earlier build: vince-head.film.glb, vince-head.rough.glb, fit_head.json> <its full commit>
# With ONLY_STILLS=1 in the environment: the proof camera's two pictures and no seat.
# Commit the code first: the records name the commit and its count of changes. At most two render processes at a time
# (one Blender and one page). The sheet is copied to /tmp first. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; PICK="${3:?the pick}"; SAMPLES="${4:?samples}"; BEFORE="${5:?the earlier build}"; BEFORE_COMMIT="${6:?its commit}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo
mkdir -p "$WORK/shell" "$WORK/before" "$WORK/stills_$PICK" "$WORK/before/stills_$PICK" "$SHEETS" "$OUT"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
cp "$BEFORE/vince-head.film.glb" "$BEFORE/vince-head.rough.glb" "$BEFORE/fit_head.json" "$WORK/before/"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 pipeline/heads/vince/tripo/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" > "$WORK/shell/build.log"
fi
if [ ! -f "$WORK/laugh.json" ]; then
  ( cd "$GAME" && npx tsx "$ROOT/pipeline/heads/vince/tripo/laugh_faces.ts" "$ROOT/$WORK/laugh.json" > "$ROOT/$WORK/laugh.log" 2>&1 )
fi
# the face: the tick's shapes, the tick's pitch of the head (the player's pitch is down when over 0; headBackDeg is back
# when over 0) and each eyeball's two angles from the tick's eyeLook weights
# the picks of tripo.json proof.ownPicks (no faces of the player: one shape at a weight, to show that shape) stand
# beside the player's picks, with no tick and no pitch
python3 - "$WORK/laugh.json" <<'P'
import json, sys
d = json.load(open(sys.argv[1])); own = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["proof"]["ownPicks"]
for k, v in own.items():
    if k != "note":
        d["picks"][k] = {"shapes": v["shapes"], "tick": None, "offsetSeconds": None, "blink": None, "bodyMouthOpen": None, "headPitchDeg": 0.0, "headYawDeg": 0.0, "line": v["line"]}
json.dump(d, open(sys.argv[1], "w"), indent=1)
P
FACES="$(python3 -c "
import json, sys
p = json.load(open(sys.argv[1]))['picks'][sys.argv[2]]
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
print(json.dumps({sys.argv[2]: {'shapes': p['shapes'], 'headBackDeg': -p['headPitchDeg'], 'eyes': eye_turn.turns(p['shapes'])}}))" "$WORK/laugh.json" "$PICK")"
cp pipeline/heads/vince/tripo/holes.mjs "$GAME/src/world/bench/holes.mjs"
seat() { # <folder with the two files> <out folder>
  ( cd "$GAME"
    cp "$ROOT/$1/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$1/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$2/$t"
      node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$2/$t" --faces "$FACES" > "$ROOT/$2/$t.log" 2>&1
    done )
}
if [ "${ONLY_STILLS:-0}" = "1" ]; then # the proof camera's two pictures and no seat: the two builds' stills side by side in time
  $BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/shell/vince-head.film.glb" "$WORK/stills_$PICK" film "$SAMPLES" "$WORK/laugh.json" "$PICK" > "$WORK/stills_$PICK.log" 2>&1 &
  $BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/before/vince-head.film.glb" "$WORK/before/stills_$PICK" film "$SAMPLES" "$WORK/laugh.json" "$PICK" > "$WORK/before/stills_$PICK.log" 2>&1 &
  wait
  python3 pipeline/heads/vince/tripo/pair_eyes.py "$WORK" "$SHEETS" "$OUT" "$PICK" "$BEFORE_COMMIT"
  exit 0
fi
$BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/shell/vince-head.film.glb" "$WORK/stills_$PICK" film "$SAMPLES" "$WORK/laugh.json" "$PICK" > "$WORK/stills_$PICK.log" 2>&1 &
seat "$WORK/before" "$WORK/before/game_$PICK"
wait
$BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/before/vince-head.film.glb" "$WORK/before/stills_$PICK" film "$SAMPLES" "$WORK/laugh.json" "$PICK" > "$WORK/before/stills_$PICK.log" 2>&1 &
seat "$WORK/shell" "$WORK/shell/game_$PICK"
wait
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and the head bone is pitched by the tick's pitch; each eyeball is turned by the two angles its eyeLook weights stand for (eye_turn.py); the tick's turn of the head and the body's action of the tick are NOT applied",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 pipeline/heads/vince/tripo/pair_eyes.py "$WORK" "$SHEETS" "$OUT" "$PICK" "$BEFORE_COMMIT"
