#!/usr/bin/env bash
# The hair's piece against the hair's shell (lead's B1018): build the fitted head twice (fit_head.py without and with
# --piece) and draw the trial's pictures and numbers.
#   bash pipeline/heads/vince/tripo/hair_trial.sh <his file, outside the tree> <the hair piece's folder, outside the tree> <scratch worktree of the game with src/world/bench/holes.mjs> [samples]
# Commit the code first: the records name the commit and its count of changes. At most two render processes at a time.
# The sheets are copied to /tmp first; nothing reads references/approved after that. His file and the piece never enter the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; PIECE="${2:?the piece}"; GAME="${3:?the scratch worktree}"; SAMPLES="${4:-64}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo
mkdir -p "$WORK/shell" "$WORK/piece" "$WORK/stills" "$SHEETS" "$OUT"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
cp "references/approved/VR Poker - R4 P2 - 2400x1792.png" "$SHEETS/P2.png"
cp "references/approved/VR Poker - R4 V1 - 2720x1530.png" "$SHEETS/V1.png"
A=("$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb")
python3 pipeline/heads/vince/tripo/fit_head.py "${A[@]}" "$WORK/shell" > "$WORK/shell/build.log" &
python3 pipeline/heads/vince/tripo/fit_head.py "${A[@]}" "$WORK/piece" --piece "$PIECE" > "$WORK/piece/build.log"
wait
$BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$WORK/piece/vince-head.film.glb" "$WORK/stills" film "$SAMPLES" > "$WORK/stills.log" 2>&1 &
FACES='{"rest": {"shapes": {}}, "toSal": {"shapes": {}, "turnTo": "sal"}, "toPlayer": {"shapes": {}, "turnTo": "player"}}'
( cd "$GAME"
  for v in shell piece; do
    # the game's scene: the two files stand in for the head's files in the scratch worktree only
    cp "$ROOT/$WORK/$v/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$v/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in rough film; do
      mkdir -p "$ROOT/$WORK/$v/game/$t"
      node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/$v/game/$t" --faces "$FACES" > "$ROOT/$WORK/$v/game/$t.log" 2>&1
    done
  done )
wait
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, untracked there) and the head's two files replaced by the trial's; 'toSal' and 'toPlayer' turn the head bone alone about the room's upright toward Sal's head and toward the seat, 70 degrees at most",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 pipeline/heads/vince/tripo/pair_hair.py "$WORK" "$SHEETS" "$OUT"
