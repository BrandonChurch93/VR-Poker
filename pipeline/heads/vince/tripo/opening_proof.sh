#!/usr/bin/env bash
# The opening's shape of the eyes in the laugh and the smile (fit_head.py openingShape; lead's B1252 (2), B1350 (5),
# B1412 (8)): both eyes from the seat at 6x on both tiers, wearing the faces' owner's own weights of his rows (tripo.json
# fit.openingShape.poses: the laugh's peak and the smile), the laugh with the head as the bone leaves it and turned toward
# the seat by the game's own bone turn: F2's laughing eyes over | the pair before (built files of the commit given) |
# this commit's build. And on both pairs the faces' owner's own rows for Vince (faces_rows.sh, his reader as it stands at
# openingProof.hisCommit), the showing triangles near each eye that lie turned over in each pose, the head's own test on
# this build, and fit_head.json's record of the stage.
#   bash pipeline/heads/vince/tripo/opening_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [the folder of the hair builder's ear pieces, outside the tree] [a folder holding fit_head.py's his.npz and his_net.npz] [scratch dir for faces_rows.sh, outside the tree]
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"; ROWS="${6:-/tmp/vince_faces_rows}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"; SHEETS=/tmp/vince_head_sheets
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$SHEETS" "$OUT"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
if [ -n "$SEED" ]; then for f in his.npz his_net.npz; do [ -e "$WORK/cache/$f" ] || ln -s "$(readlink -f "$SEED/$f")" "$WORK/cache/$f"; done; fi
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
for f in vince-head.film.glb vince-head.rough.glb fit_head.json; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
python3 - "$WORK/faces.json" "$WORK/weights.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; W = T['fit']['openingShape']['poses']
f = {'laugh': {'shapes': W['laugh'], 'eyes': eye_turn.turns(W['laugh'])},
     'laughTurnedToTheSeat': {'shapes': W['laugh'], 'eyes': eye_turn.turns(W['laugh']), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}},
     'smile': {'shapes': W['smile'], 'eyes': eye_turn.turns(W['smile'])}}
# lead's B1460 (4): every bar on an eye's white is read with the eyes' dart at 0 (eyeLookInRight and eyeLookOutLeft, which the weights carry from the player's tick); only these two faces are dumped
for k in ('laugh', 'smile'):
    w = {n: (0.0 if n in ('eyeLookInRight', 'eyeLookOutLeft') else v) for n, v in W[k].items()}
    f[k + 'TurnedToTheSeatDartAt0'] = {'shapes': w, 'eyes': eye_turn.turns(w), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}, 'dump': True}
json.dump(f, open(sys.argv[1], 'w')); json.dump({k: v['shapes'] for k, v in f.items() if 'TurnedToTheSeat' not in k}, open(sys.argv[2], 'w'))
json.dump({'rest': {}, 'smile': W['smile'], 'laugh': W['laugh']}, open(sys.argv[2][:-len('weights.json')] + 'lid_faces.json', 'w'))
P
SHOT="$(python3 -c "
import json; M = json.load(open('$HERE/tripo.json'))['openingProof']
print('--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --place2 0,1.2,0.9 --aim2head %s --aim2follows 1 --fov2 %r --name2 eyes6x' % (','.join(repr(v) for v in M['aimHeadM']), M['fovDeg']))")"
HIS="$(python3 -c "import json; print(json.load(open('$HERE/tripo.json'))['openingProof']['hisCommit'])")"
AIMH="$(python3 -c "import json; print(','.join(repr(v) for v in json.load(open('$HERE/tripo.json'))['openingProof']['aimHeadM']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  # the game's scene: the two files stand in for the head's files in the scratch worktree only
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/$b/eyes/$t"
      node src/world/bench/holes.mjs --tier $t $SHOT --out "$ROOT/$WORK/$b/eyes/$t" --faces "$(cat "$ROOT/$WORK/faces.json")" > "$ROOT/$WORK/$b/eyes/$t.log" 2>&1
      # the white either side of the iris from the seat (white_px.py, by width and by px) on the two turned faces, then the dumps go
      for e in left right; do
        python3 "$ROOT/$HERE/white_px.py" "$ROOT/$WORK/$b/vince-head.$t.glb" "$ROOT/$WORK/$b/eyes/$t" $t $e "$AIMH" > "$ROOT/$WORK/$b/white.$t.$e.json" 2> "$ROOT/$WORK/$b/white.$t.$e.err" || true
      done
      # what stands in the mouth's opening from the seat, by the head's parts, and the lower row as a strip (mouth_parts.py; lead's B1460 (3)): the laugh as the weights have it and with mouthLowerDown at 0.5
      for m in - 0.5; do
        python3 "$ROOT/$HERE/mouth_parts.py" "$ROOT/$WORK/$b/vince-head.$t.glb" "$ROOT/$WORK/faces.json" laugh $m - "$ROOT/$WORK/$b/eyes/$t/$t.laughTurnedToTheSeatDartAt0.seat3x.dump.json" > "$ROOT/$WORK/$b/mouth_parts.$t.$m.json" 2> "$ROOT/$WORK/$b/mouth_parts.$t.$m.err" || true
      done
      rm -f "$ROOT/$WORK/$b/eyes/$t"/*.dump.json
    done
  done )
# the lower lid's edge against the ball on both pairs' own points (lid_ball.py: rest, smile, laugh's peak)
for b in before shell; do for t in film rough; do
  python3 $HERE/lid_ball.py "$WORK/$b/vince-head.$t.glb" "$WORK/lid_faces.json" --shapes > "$WORK/$b/lid_ball.$t.json"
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
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and each eyeball is turned by the two angles eye_turn.py gives for them",
           "placeM": [0, 1.2, 0.9]}, open(out, "w"), indent=1)
P
python3 $HERE/pair_opening.py "$WORK" "$SHEETS" "$OUT" "$BEFORE"
