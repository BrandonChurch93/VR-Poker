#!/usr/bin/env bash
# His own ears in the head (lead's B1185 (4), B1245, B1254 (4)): the hair builder's pieces of Brandon's ears laid into
# both tiers by fit_head.py --ears. From the seat in the game's room: his file as it came | the film tier | the rough
# tier at rest at 3x (seat_sheet.py), and the ear the seat sees at 6x (pair_ears.py): his file as it came | the pair of
# tripo.json earsProof.before | this commit's build at rest | this commit's build at the laugh's peak, rows the film
# tier and the rough tier. And (lead's B1272 (2)) the rough tier from the seat at 3x at rest and in both of the game's
# turns beside the same three views of the heads' branch's merge named in tripo.json earsProof.turns (turns_sheet.py).
#   bash pipeline/heads/vince/tripo/ears_proof.sh <his file, outside the tree> <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <the folder of the hair builder's ear pieces, outside the tree>
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. Two pages at a time, no Blender. His file and the pieces never enter the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; EARS="${3:?the ear pieces folder}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/seat" "$WORK/before" "$WORK/beside" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py --ears "$EARS" "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
BEFORE="$(python3 -c "import json; print(json.load(open('$HERE/tripo.json'))['earsProof']['before'])")"
for t in film rough; do git show "$BEFORE:$BUILT/vince-head.$t.glb" > "$WORK/before/vince-head.$t.glb"; done
FACES="$(python3 -c "
import json
F = json.load(open('$HERE/tripo.json'))['lidsProof']['faces']
print(json.dumps({'rest': {'shapes': {}}, 'laugh': {'shapes': F['laugh'], 'at': ['ear6x']}}))")"
TURNS="$(python3 -c "
import json
V = json.load(open('$HERE/tripo.json'))['earsProof']['turns']['views']
print(json.dumps({k: {'shapes': {}, 'turnTo': v['turnTo'], 'turnMostDeg': v['mostDeg'], 'headBackDeg': -v['downDeg'], 'at': ['seat3x']} for k, v in V.items() if 'turnTo' in v}))")"
FACES_ROUGH="$(python3 -c "
import json, sys; a = json.loads(sys.argv[1]); a.update(json.loads(sys.argv[2])); print(json.dumps(a))" "$FACES" "$TURNS")"
TURNS_BESIDE="$(python3 -c "
import json, sys; a = {'rest': {'shapes': {}, 'at': ['seat3x']}}; a.update(json.loads(sys.argv[1])); print(json.dumps(a))" "$TURNS")"
python3 - "$HERE/tripo.json" "$WORK/beside" <<'P'
import hashlib, json, os, subprocess, sys
K = json.load(open(sys.argv[1]))["earsProof"]["turns"]; os.makedirs(sys.argv[2], exist_ok=True)
b = subprocess.run(["git", "show", K["besideCommit"] + ":" + K["besideFile"]], capture_output=True, check=True).stdout
assert hashlib.sha256(b).hexdigest() == K["besideSha256"], "the file beside is not the one tripo.json names"
open(os.path.join(sys.argv[2], "vince-head.rough.glb"), "wb").write(b)
P
EAR="$(python3 -c "
import json; K = json.load(open('$HERE/tripo.json'))['earsProof']
print('--place2 0,1.2,0.9 --aim2head ' + ','.join(repr(x) for x in K['earAimInTheHeadsFrameM']) + ' --fov2 ' + repr(K['earFovDeg']) + ' --name2 ear6x')")"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  SEAT="--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x $EAR"
  # the pair before: the ear at 6x at rest alone
  cp "$ROOT/$WORK/before/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/before/vince-head.film.glb" public/assets/men/vince-head.film.glb
  for t in film rough; do
    mkdir -p "$ROOT/$WORK/before/seat/$t"
    node src/world/bench/holes.mjs --tier $t $SEAT --out "$ROOT/$WORK/before/seat/$t" --faces '{"rest":{"shapes":{},"at":["ear6x"]}}' > "$ROOT/$WORK/before/seat/$t.log" 2>&1 &
  done
  wait
  cp "$ROOT/$WORK/shell/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/shell/vince-head.film.glb" public/assets/men/vince-head.film.glb
  for t in film rough; do
    mkdir -p "$ROOT/$WORK/seat/$t"
    F="$FACES"; [ $t = rough ] && F="$FACES_ROUGH"
    node src/world/bench/holes.mjs --tier $t $SEAT --out "$ROOT/$WORK/seat/$t" --faces "$F" > "$ROOT/$WORK/seat/$t.log" 2>&1 &
  done
  wait
  mkdir -p "$ROOT/$WORK/seat/his"
  node src/world/bench/holes.mjs --tier film $SEAT --out "$ROOT/$WORK/seat/his" --faces '{"rest":{"shapes":{}}}' --raw "$SRC" --rawframe "$FRAME" > "$ROOT/$WORK/seat/his.log" 2>&1
  # the rough tier of the heads' branch's merge beside (lead's B1272 (2)): the same three views; this build's file back after
  cp "$ROOT/$WORK/beside/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
  mkdir -p "$ROOT/$WORK/beside/seat"
  node src/world/bench/holes.mjs --tier rough $SEAT --out "$ROOT/$WORK/beside/seat" --faces "$TURNS_BESIDE" > "$ROOT/$WORK/beside/seat.log" 2>&1
  cp "$ROOT/$WORK/shell/vince-head.rough.glb" public/assets/men/vince-head.rough.glb )
for t in film rough his; do tt=$t; [ $t = his ] && tt=film; test -f "$WORK/seat/$t/$tt.seat3x.rows.json"; done
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit), the head's two files replaced by this build's, and a hook in src/capture/api.ts that hands the tool the page's three.js, its renderer, its scene and its glTF loader",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 $HERE/seat_sheet.py "$WORK" "$OUT"
python3 $HERE/pair_ears.py "$WORK" "$OUT" "$EARS"
python3 $HERE/turns_sheet.py "$WORK" "$OUT"
