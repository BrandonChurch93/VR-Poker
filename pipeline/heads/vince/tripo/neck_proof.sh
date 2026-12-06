#!/usr/bin/env bash
# The neck under the cut (lead's B1296 (2)): from the seat in the game's room at 3x, at rest and with the head turned
# 30 degrees each way by the game's own bone turn (src/faces/body.ts applyBody: the neck's share 0.4), on film and on
# rough: his file as it came | the pair before (built files of the commit given) | this commit's build; and the
# counts of neck_read.py on each of the tiers' frames (the page's own world places, dumped with each picture).
# And, for the lead's B1185 (6), the same counts and one sheet with the head pitched to the game's limits (up
# pitchUpDeg, down pitchDownDeg of tripo.json neckProof; src/faces/body.ts headMaxDegrees).
#   bash pipeline/heads/vince/tripo/neck_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [the folder of the hair builder's ear pieces, outside the tree]
# Commit the code first: the records name the commit and its count of changes. The tiers are built here from this
# commit. Two pages at a time at most, no Blender. His file never enters the tree.
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/neck/before" "$WORK/neck/now" "$WORK/neck/his" "$WORK/before" "$OUT"
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
for t in film rough; do git show "$BEFORE:$BUILT/vince-head.$t.glb" > "$WORK/before/vince-head.$t.glb"; done
FACES="$(python3 -c "
import json
N = json.load(open('$HERE/tripo.json'))['neckProof']; g = lambda y: {'shapes': {}, 'gameTurn': {'yawDeg': y, 'pitchDeg': 0, 'neckShare': N['neckShare']}, 'dump': True}
p = lambda a: {'shapes': {}, 'gameTurn': {'yawDeg': 0, 'pitchDeg': a, 'neckShare': N['neckShare']}, 'dump': True}
print(json.dumps({'rest': {'shapes': {}, 'dump': True}, 'toHisLeft': g(N['turnDeg']), 'toHisRight': g(-N['turnDeg']), 'chinUp': p(-N['pitchUpDeg']), 'chinDown': p(N['pitchDownDeg'])}))")"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  for w in before now; do
    d=shell; [ $w = before ] && d=before
    for t in film rough; do cp "$ROOT/$WORK/$d/vince-head.$t.glb" public/assets/men/vince-head.$t.glb; done
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/neck/$w/$t"
      node src/world/bench/holes.mjs $SHOT --tier $t --out "$ROOT/$WORK/neck/$w/$t" --faces "$FACES" > "$ROOT/$WORK/neck/$w/$t.log" 2>&1 &
    done
    wait
  done
  node src/world/bench/holes.mjs $SHOT --tier film --out "$ROOT/$WORK/neck/his" --faces "$FACES" --raw "$SRC" --rawframe "$FRAME" > "$ROOT/$WORK/neck/his.log" 2>&1 )
python3 - "$GAME" "$WORK/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by the build drawn",
           "placeM": [0, 1.2, 0.9], "aimM": [-0.83, 1.285, 0.0], "fovDeg": 16.67}, open(out, "w"), indent=1)
P
python3 $HERE/rest_far.py "$SRC" "$WORK/shell/vince-head.film.glb" "$WORK/shell/vince-head.rough.glb" "$WORK/far.json" "$WORK/cache" > "$WORK/far.log"
for w in before now; do for t in film rough; do for f in rest toHisLeft toHisRight chinUp chinDown; do
  python3 -W ignore $HERE/neck_read.py "$WORK/neck/$w/$t/$t.$f.seat3x.dump.json" --his "$WORK/cache/his.npz" --cam 0,1.2,0.9 -0.83,1.285,0.0 16.67 960 --mask "$WORK/neck/$w/$t/$t.$f.mask.png" > "$WORK/neck/$w/$t/$t.$f.read.json"
done; done; done
python3 $HERE/neck_sheet.py "$WORK" "$OUT" "$BEFORE"
