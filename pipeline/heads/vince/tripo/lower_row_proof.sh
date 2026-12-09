#!/usr/bin/env bash
# The lower row at the laugh (fit_head.py lowerRowLevel; lead's B1568 (4)): the mouth from the seat at 6x on both tiers,
# the head turned toward the seat by the game's own bone turn, wearing the laugh's peak as the heads' merge holds it
# (tripo.json lowerRowProof.laugh; start tick 0, peak tick 35, no blink, dart 0, the weights set fixed), and the same
# face with mouthLowerDownLeft at lowerRowProof.withLowerDownLeft: the pair before (built files of the commit given) |
# this commit's build. And on both pairs: what stands in the mouth's opening by the head's parts (mouth_parts.py),
# the lower row against the lower lip's rim (lower_row.py), the faces' owner's rows for Vince (faces_rows.sh, his
# reader as it stands at lowerRowProof.hisCommit), the head's own test on this build and fit_head.json's record.
#   bash pipeline/heads/vince/tripo/lower_row_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [the folder of the hair builder's ear pieces, outside the tree] [a folder holding fit_head.py's his.npz and his_net.npz] [scratch dir for faces_rows.sh, outside the tree]
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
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
python3 - "$WORK/faces.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; L = T['lowerRowProof']
turn = {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}
w2 = dict(L['laugh'], mouthLowerDownLeft=L['withLowerDownLeft'])
json.dump({'laugh': {'shapes': L['laugh'], 'eyes': eye_turn.turns(L['laugh']), 'gameTurn': turn},
           'laughWithLowerDownLeft': {'shapes': w2, 'eyes': eye_turn.turns(w2), 'gameTurn': turn}}, open(sys.argv[1], 'w'))
json.dump(L['laugh'], open(sys.argv[1][:-len('faces.json')] + 'laugh.json', 'w')); json.dump(w2, open(sys.argv[1][:-len('faces.json')] + 'laugh_with.json', 'w'))
P
SHOT="$(python3 -c "
import json; L = json.load(open('$HERE/tripo.json'))['lowerRowProof']
print('--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --place2 0,1.2,0.9 --aim2head %s --aim2follows 1 --fov2 %r --name2 mouth6x' % (','.join(repr(v) for v in L['aimHeadM']), L['fovDeg']))")"
HIS="$(python3 -c "import json; print(json.load(open('$HERE/tripo.json'))['lowerRowProof']['hisCommit'])")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  # the game's scene: the two files stand in for the head's files in the scratch worktree only
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/$b/mouth/$t"
      node src/world/bench/holes.mjs --tier $t $SHOT --out "$ROOT/$WORK/$b/mouth/$t" --faces "$(cat "$ROOT/$WORK/faces.json")" > "$ROOT/$WORK/$b/mouth/$t.log" 2>&1
    done
  done )
for b in before shell; do for t in film rough; do
  for f in laugh laughWithLowerDownLeft; do
    python3 $HERE/mouth_parts.py "$WORK/$b/vince-head.$t.glb" "$WORK/faces.json" $f > "$WORK/$b/mouth_parts.$t.$f.json" 2> "$WORK/$b/mouth_parts.$t.$f.err" || true
  done
  python3 $HERE/lower_row.py "$WORK/$b/vince-head.$t.glb" "$WORK/laugh.json" > "$WORK/$b/lower_row.$t.laugh.json"
  python3 $HERE/lower_row.py "$WORK/$b/vince-head.$t.glb" "$WORK/laugh_with.json" > "$WORK/$b/lower_row.$t.laughWithLowerDownLeft.json"
done; done
for b in before shell; do
  bash $HERE/faces_rows.sh "$HIS" "$WORK/$b" "$ROWS" > "$WORK/$b/faces_rows.txt" 2>&1 || true
done
( VINCE_HEAD_DIR="$ROOT/$WORK/shell" npx vitest run tests/faces.head.vince.test.ts > "$WORK/test.log" 2>&1 ) || true
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and each eyeball is turned by the two angles eye_turn.py gives for the weights; no tick runs and no blink of the game's stands in a picture",
           "placeM": [0, 1.2, 0.9]}, open(out, "w"), indent=1)
P
python3 $HERE/pair_lower_row.py "$WORK" "$OUT" "$BEFORE"
