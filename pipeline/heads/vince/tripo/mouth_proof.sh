#!/usr/bin/env bash
# The lips' fold out of the teeth's way (fit_head.py lip_fold; lead's B1351 (3), B1383 (5)): the mouth from the seat at
# 6x on both tiers at the laugh's peak as the faces' player holds it (laugh_faces.ts), with the head as the bone leaves
# it and turned toward the seat by the game's own bone turn, and in the smile of presets.json: F2's laughing mouth | the
# pair before (built files of the commit given) | this commit's build. And mouth_read.py's numbers on both builds,
# fold_px.py's px between the upper lip's edge and the upper row's top in each picture of the sheets, the head's own
# test on this build, and fit_head.json's record of the lift.
#   bash pipeline/heads/vince/tripo/mouth_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [the folder of the hair builder's ear pieces, outside the tree] [a folder holding fit_head.py's his.npz and his_net.npz of his file, to save sampling it again]
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. One page at a time, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"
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
if [ ! -f "$WORK/laugh.json" ]; then
  ( cd "$GAME" && npx tsx "$ROOT/$HERE/laugh_faces.ts" "$ROOT/$WORK/laugh.json" > "$ROOT/$WORK/laugh.log" 2>&1 )
fi
python3 - "$WORK/laugh.json" "$WORK/faces.json" "$WORK/weights.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
M = json.load(open('pipeline/heads/vince/tripo/tripo.json'))['mouthProof']
p = json.load(open(sys.argv[1]))['picks']['laughPeak']['shapes']; s = json.load(open('pipeline/heads/vince/presets.json'))['more']['smile']
f = {'laughPeak': {'shapes': p, 'eyes': eye_turn.turns(p), 'dump': True},
     'laughPeakTurnedToTheSeat': {'shapes': p, 'eyes': eye_turn.turns(p), 'gameTurn': {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}, 'dump': True},
     'smile': {'shapes': s, 'eyes': eye_turn.turns(s), 'dump': True}}
json.dump(f, open(sys.argv[2], 'w')); json.dump({k: v['shapes'] for k, v in f.items() if k != 'laughPeakTurnedToTheSeat'}, open(sys.argv[3], 'w'))
P
SHOT="$(python3 -c "
import json; M = json.load(open('$HERE/tripo.json'))['mouthProof']
print('--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --place2 0,1.2,0.9 --aim2head %s --aim2follows 1 --fov2 %r --name2 mouth6x' % (','.join(repr(v) for v in M['aimHeadM']), M['fovDeg']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  # the game's scene: the two files stand in for the head's files in the scratch worktree only
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/$b/mouth/$t"
      node src/world/bench/holes.mjs --tier $t $SHOT --out "$ROOT/$WORK/$b/mouth/$t" --faces "$(cat "$ROOT/$WORK/faces.json")" > "$ROOT/$WORK/$b/mouth/$t.log" 2>&1
      rm -f "$ROOT/$WORK/$b/mouth/$t"/*.seat3x.dump.json
    done
  done )
for b in before shell; do for t in film rough; do
  python3 -B $HERE/mouth_read.py "$WORK/$b/vince-head.$t.glb" "$WORK/cache/laid_$t.npz" "$WORK/weights.json" "$WORK/$b/mouth_read.$t.json" > "$WORK/$b/mouth_read.$t.log"
  # fold_px.py: what each px between the upper lip's edge and the upper row's top is, in the very pictures of the sheets
  for f in laughPeak laughPeakTurnedToTheSeat smile; do
    python3 -B $HERE/fold_px.py "$WORK/$b/vince-head.$t.glb" "$WORK/cache/laid_$t.npz" "$WORK/$b/mouth/$t/$t.$f.mouth6x.dump.json" "$WORK/$b/mouth/$t/$t.seat3x.rows.json" $f mouth6x - "$WORK/$b/mouth/$t/$t.$f.mouth6x.lit.png" > "$WORK/$b/fold_px.$t.$f.json"
  done
done; done
( VINCE_HEAD_DIR="$ROOT/$WORK/shell" npx vitest run tests/faces.head.vince.test.ts > "$WORK/test.log" 2>&1 ) || true
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and each eyeball is turned by the two angles its eyeLook weights stand for (eye_turn.py); where a face has a turn, the head and neck bones are turned by the game's own rule (src/faces/body.ts applyBody)",
           "placeM": [0, 1.2, 0.9]}, open(out, "w"), indent=1)
P
python3 $HERE/pair_mouth.py "$WORK" "$SHEETS" "$OUT" "$BEFORE"
