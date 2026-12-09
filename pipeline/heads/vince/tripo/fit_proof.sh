#!/usr/bin/env bash
# Brandon's head of Vince, fitted: build both tiers (fit_head.py) and draw the rest proof's pictures.
#   bash pipeline/heads/vince/tripo/fit_proof.sh <his file, outside the tree> <scratch worktree of the game with src/world/bench/holes.mjs> [samples]
# Commit the code first: the records name the commit and its count of changes. At most two render processes at a time.
# The sheets are copied to /tmp first; nothing reads references/approved after that. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; SAMPLES="${3:-64}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo
mkdir -p "$WORK/stills" "$WORK/game/rough" "$WORK/game/film" "$SHEETS" "$BUILT" "$OUT"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
[ -f "$SHEETS/P2.png" ] || { echo "no copy of P2 at $SHEETS/P2.png"; exit 1; }
BEFORE="out/work/vince_tripo/685c5e09/game"; [ -f "$BEFORE/rough/rough.rest.seat3x.lit.png" ] || { echo "no seat stills of the head before at $BEFORE"; exit 1; }
python3 pipeline/heads/vince/tripo/fit_head.py "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$BUILT" > "$WORK/build.log"
# the game's scene: the two files stand in for the head's files in the scratch worktree only
cp "$BUILT/vince-head.rough.glb" "$GAME/public/assets/men/vince-head.rough.glb"
cp "$BUILT/vince-head.film.glb" "$GAME/public/assets/men/vince-head.film.glb"
$BL --background --factory-startup --python pipeline/heads/vince/tripo/proof_stills.py -- "$BUILT/vince-head.film.glb" "$WORK/stills" film "$SAMPLES" > "$WORK/stills.log" 2>&1 &
( cd "$GAME"
  for t in rough film; do
    node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$ROOT/$WORK/game/$t" --faces '{"rest": {"shapes": {}}}' > "$ROOT/$WORK/game/$t.log" 2>&1
  done )
wait
python3 - "$GAME" "$WORK/game/game.json" <<'P'
import hashlib, json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, untracked there) and the head's two files replaced by the fitted head's",
           "headFilesThere": {t: sha(f"{g}/public/assets/men/vince-head.{t}.glb") for t in ("rough", "film")},
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 pipeline/heads/vince/tripo/pair_fit.py "$BUILT" "$WORK/stills" "$WORK/game" "$SHEETS/F2.png" "$SHEETS/P2.png" "$OUT" "$BEFORE"
