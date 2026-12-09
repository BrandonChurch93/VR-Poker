#!/usr/bin/env bash
# Rough's flat patches (lead's B1468 (5), B1507 (6)): the rough tier from the seat, the head turned toward the seat, at
# 6x at the mouth's corner at the picture's left in the laugh, the smile and at rest, at 6x at the eyes in the laugh, and
# the whole head at rest at 3x: the pair before (built files of the commit given) | this commit's build. With the count
# of sharp px in each crop on both, the head primitive's attributes on both pairs' files, the faces' owner's rows for
# Vince on this build (faces_rows.sh at openingProof.hisCommit) and the head's own test on this build.
#   bash pipeline/heads/vince/tripo/facets_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [the folder of the hair builder's ear pieces, outside the tree] [a folder holding fit_head.py's his.npz and his_net.npz] [scratch dir for faces_rows.sh, outside the tree]
# Commit the code first: the record names the commit and its count of changes. Both tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"; ROWS="${6:-/tmp/vince_faces_rows}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$OUT"
if [ -n "$SEED" ]; then for f in his.npz his_net.npz; do [ -e "$WORK/cache/$f" ] || ln -s "$(readlink -f "$SEED/$f")" "$WORK/cache/$f"; done; fi
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
for f in vince-head.film.glb vince-head.rough.glb fit_head.json; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
python3 - "$WORK/faces_corner.json" "$WORK/faces_eyes.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; F = T['facetsProof']; W = T['fit']['openingShape']['poses']
turn = {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}
laugh = dict(W['laugh'], mouthLowerDownLeft=F['mouthLowerDown'], mouthLowerDownRight=F['mouthLowerDown'])
f = {'laugh': {'shapes': laugh, 'eyes': eye_turn.turns(laugh), 'gameTurn': turn}, 'smile': {'shapes': W['smile'], 'eyes': eye_turn.turns(W['smile']), 'gameTurn': turn}, 'rest': {'shapes': {}, 'eyes': eye_turn.turns({}), 'gameTurn': turn}}
json.dump(f, open(sys.argv[1], 'w')); json.dump({'laugh': f['laugh']}, open(sys.argv[2], 'w'))
P
SEAT="--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --place2 0,1.2,0.9 --aim2follows 1"
CORNER="$(python3 -c "
import json; T = json.load(open('$HERE/tripo.json')); F = T['facetsProof']
print('--aim2head %s --fov2 %r --name2 corner6x' % (','.join(repr(v) for v in F['cornerAimHeadM']), F['fovDeg']))")"
EYES="$(python3 -c "
import json; T = json.load(open('$HERE/tripo.json')); M = T['openingProof']
print('--aim2head %s --fov2 %r --name2 eyes6x' % (','.join(repr(v) for v in M['aimHeadM']), M['fovDeg']))")"
HIS="$(python3 -c "import json; print(json.load(open('$HERE/tripo.json'))['openingProof']['hisCommit'])")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  # the game's scene: the two files stand in for the head's files in the scratch worktree only
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    mkdir -p "$ROOT/$WORK/$b/corner" "$ROOT/$WORK/$b/eyes"
    node src/world/bench/holes.mjs --tier rough $SEAT $CORNER --out "$ROOT/$WORK/$b/corner" --faces "$(cat "$ROOT/$WORK/faces_corner.json")" > "$ROOT/$WORK/$b/corner.log" 2>&1
    node src/world/bench/holes.mjs --tier rough $SEAT $EYES --out "$ROOT/$WORK/$b/eyes" --faces "$(cat "$ROOT/$WORK/faces_eyes.json")" > "$ROOT/$WORK/$b/eyes.log" 2>&1
  done )
bash $HERE/faces_rows.sh "$HIS" "$WORK/shell" "$ROWS" > "$WORK/shell/faces_rows.txt" 2>&1 || true
( VINCE_HEAD_DIR="$ROOT/$WORK/shell" npx vitest run tests/faces.head.vince.test.ts > "$WORK/test.log" 2>&1 ) || true
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given, no tick runs and no blink of the game's stands in a picture",
           "placeM": [0, 1.2, 0.9]}, open(out, "w"), indent=1)
P
python3 $HERE/pair_facets.py "$WORK" "$OUT" "$BEFORE"
