#!/usr/bin/env bash
# The unwrapping step (lead's B1696 (3), B1718 (4), B1726 (2)): the front hairline at rest from the seat at 6x, the build
# before | this commit's build, rough above and film below, one sheet; and in its record how many pixels of each still
# differ between the two builds (the hairline at 6x at rest; the seat at 3x at rest and in the laugh at jawOpen 0.50).
# Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/hairline_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [ear pieces' folder] [a folder holding his.npz and his_net.npz]
# It builds into out/work/vince_tripo/<commit>/shell as arc_proof.sh does (and uses that build if it stands there).
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$WORK/hairline" "$OUT"
if [ -n "$SEED" ]; then for f in his.npz his_net.npz; do [ -e "$WORK/cache/$f" ] || ln -s "$(readlink -f "$SEED/$f")" "$WORK/cache/$f"; done; fi
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
for f in vince-head.film.glb vince-head.rough.glb fit_head.json; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
python3 - "$WORK/hairline/faces.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; F = json.load(open('pipeline/heads/vince/presets.json'))['faces']
turn = {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}
faces = {'rest': F['rest'], 'laugh': T['toothpick']['faces']['laughAtJaw050']}
json.dump({k: {'shapes': w, 'eyes': eye_turn.turns(w), 'gameTurn': turn} for k, w in faces.items()}, open(sys.argv[1], 'w'))
P
SHOT="$(python3 -c "
import json; T = json.load(open('$HERE/tripo.json')); H = T['hairlineRows']['proof']; A = T['arcProof']
print('--litonly 1 --place 0,1.2,0.9 --aim %s --fov %r --name seat3x --place2 0,1.2,0.9 --aim2head %s --aim2follows 1 --fov2 %r --name2 hair6x' % (','.join(repr(v) for v in A['aim3M']), A['fov3Deg'], ','.join(repr(v) for v in H['aimHeadM']), H['fovDeg']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in rough film; do
      mkdir -p "$ROOT/$WORK/$b/hairline/$t"
      node src/world/bench/holes.mjs --tier $t $SHOT --ride file --out "$ROOT/$WORK/$b/hairline/$t" --faces "$(cat "$ROOT/$WORK/hairline/faces.json")" > "$ROOT/$WORK/$b/hairline/$t.log" 2>&1
    done
  done )
python3 - "$GAME" "$WORK" "$OUT" "$BEFORE" <<'P'
import json, os, subprocess, sys
import numpy as np
from PIL import Image
g, work, out, before = sys.argv[1:5]
def git(*a, cwd=None): return subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True).stdout.strip()
now = git("rev-parse", "HEAD"); changes = len(git("status", "--porcelain").splitlines())
T = json.load(open("pipeline/heads/vince/tripo/tripo.json")); H = T["hairlineRows"]["proof"]; S = 960
game = {"scratchWorktreeCommit": git("rev-parse", "HEAD", cwd=g), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no", cwd=g).splitlines(),
        "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given; no tick runs and no blink of the game's is drawn", "placeM": [0, 1.2, 0.9]}
sh = Image.new("RGB", (2 * S + 8, 2 * S + 8), (255, 255, 255)); differ = {}
for r, t in enumerate(("rough", "film")):
    for c, b in enumerate(("before", "shell")):
        sh.paste(Image.open(f"{work}/{b}/hairline/{t}/{t}.rest.hair6x.lit.png").convert("RGB"), (c * (S + 8), r * (S + 8)))
    for f, cam in (("rest", "hair6x"), ("rest", "seat3x"), ("laugh", "seat3x")):
        a, b_ = (np.asarray(Image.open(f"{work}/{b}/hairline/{t}/{t}.{f}.{cam}.lit.png").convert("RGB")).astype(int) for b in ("before", "shell"))
        d = np.abs(a - b_).max(2); m = d > H["differLevels"]; ys, xs = np.where(m)
        differ[f"{t}.{f}.{cam}"] = {"pixelsThatDifferByOver%dLevels" % H["differLevels"]: int(m.sum()), "ofPixels": int(m.size), "theLargestDifference": int(d.max()),
                                    "theirBoxPx": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if m.any() else None}
name = f"{out}/vince_tripo_hairline"; sh.save(name + ".jpg", quality=90)
files = {b: {t: {"bytes": os.path.getsize(f"{work}/{b}/vince-head.{t}.glb")} for t in ("film", "rough")} for b in ("before", "shell")}
R = json.load(open(f"{work}/shell/fit_head.json"))
def find(o, k):
    if isinstance(o, dict):
        if k in o: return o[k]
        for v in o.values():
            x = find(v, k)
            if x is not None: return x
    if isinstance(o, list):
        for v in o:
            x = find(v, k)
            if x is not None: return x
    return None
json.dump({"picture": name + ".jpg", "commit": now, "changes": "+%d changes" % changes if changes else "zero +changes", "headMirrored": False,
           "rows": ["rough", "film"], "columns": ["the build of %s" % before, "the build of this commit"], "face": "rest (pipeline/heads/vince/presets.json)",
           "camera": {"placeM": [0, 1.2, 0.9], "aimInHeadM": H["aimHeadM"], "fovDeg": H["fovDeg"], "follows": True, "turn": {"yawDeg": T["openingProof"]["turnDeg"], "neckShare": T["openingProof"]["neckShare"]}},
           "laugh": {"startTick": None, "noTickRuns": True, "weights": "fixed, set on the head as given", "blinkStandsInIt": False, "dart": 0, "note": "no laugh is drawn on the sheet; the laugh at jawOpen 0.50 is drawn for the count below only"},
           "whatDiffersBetweenTheTwoBuildsStillByStill": differ, "files": files, "theHairlinesRowsAsBuilt": find(R, "hairlineRows"),
           "theHeadsCommitDrawnOn": game["scratchWorktreeCommit"], "game": game}, open(name + ".record.json", "w"), indent=1)
print(name + ".jpg", sh.size, json.dumps(differ))
P
