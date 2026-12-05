#!/usr/bin/env bash
# The hair's second trial (lead's B1054 (5)): the head's hair shell with the hair builder's normal picture of his
# strands laid into the head's own atlas, against the same head without it; from the seat at 3x, at rest and turned
# to the player, on both tiers.
#   bash pipeline/heads/vince/tripo/hair_normal_trial.sh <his file, outside the tree> <the normal pictures' folder, outside the tree> <scratch worktree of the game with src/world/bench/holes.mjs>
# Commit the code first: the records name the commit and its count of changes. One render process at a time.
# The sheet is copied to /tmp first; nothing reads references/approved after that. His file and the pictures never enter the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; HN="${2:?the normal pictures}"; GAME="${3:?the scratch worktree}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo
mkdir -p "$WORK/shell" "$WORK/strands" "$SHEETS" "$OUT"
cp "references/approved/VR Poker - R4 V1 - 2720x1530.png" "$SHEETS/V1.png"
A=("$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb")
if [ ! -f "$WORK/shell/fit_head.json" ]; then python3 pipeline/heads/vince/tripo/fit_head.py "${A[@]}" "$WORK/shell" > "$WORK/shell/build.log" & fi
python3 pipeline/heads/vince/tripo/fit_head.py "${A[@]}" "$WORK/strands" --hairnormal "$HN" > "$WORK/strands/build.log"
wait
FACES='{"rest": {"shapes": {}}, "toPlayer": {"shapes": {}, "turnTo": "player"}}'
( cd "$GAME"
  for v in shell strands; do
    # the game's scene: the two files stand in for the head's files in the scratch worktree only
    cp "$ROOT/$WORK/$v/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$v/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in rough film; do
      mkdir -p "$ROOT/$WORK/$v/game_hair/$t"
      node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/$v/game_hair/$t" --faces "$FACES" > "$ROOT/$WORK/$v/game_hair/$t.log" 2>&1
    done
  done )
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, untracked there) and the head's two files replaced by the trial's; 'toPlayer' turns the head bone alone about the room's upright toward the seat, 70 degrees at most",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 pipeline/heads/vince/tripo/pair_hair_normal.py "$WORK" "$SHEETS" "$OUT"
