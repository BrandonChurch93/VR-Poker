#!/usr/bin/env bash
# The toothpick's seat (pick_seat.py; lead's B1678 (3), B1696 (2)): the laugh at jawOpen 0.50 and the three shut faces of
# F2 from the seat at 6x on the mouth, the build before | this commit's build | F2, a sheet a tier, with the stick laid by
# the head's own ride in both builds (holes.mjs --ride file). Run from a tree with nothing uncommitted:
#   bash pipeline/heads/vince/tripo/pick_proof.sh <his file, outside the tree> <scratch worktree of the game> <the commit whose built pair stands before> [ear pieces' folder] [a folder holding his.npz and his_net.npz]
# It builds into out/work/vince_tripo/<commit>/shell as arc_proof.sh does (and uses that build if it stands there).
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC="${1:?his file}"; GAME="${2:?the scratch worktree}"; BEFORE="${3:?the commit before}"; EARS="${4:-}"; SEED="${5:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; WORK="out/work/vince_tripo/${NOW:0:8}"
BUILT=pipeline/heads/vince/tripo/built; OUT=pipeline/look/bench/vince_head_tripo; HERE=pipeline/heads/vince/tripo
mkdir -p "$WORK/shell" "$WORK/cache" "$WORK/before" "$WORK/pick" "$OUT"
if [ -n "$SEED" ]; then for f in his.npz his_net.npz; do [ -e "$WORK/cache/$f" ] || ln -s "$(readlink -f "$SEED/$f")" "$WORK/cache/$f"; done; fi
if [ ! -f "$WORK/shell/fit_head.json" ]; then
  python3 $HERE/fit_head.py ${EARS:+--ears "$EARS"} "$SRC" public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb "$BUILT/vince-tripo-still.film.glb" "$WORK/shell" "$WORK/cache" > "$WORK/shell/build.log"
fi
for f in vince-head.film.glb vince-head.rough.glb fit_head.json; do git show "$BEFORE:$BUILT/$f" > "$WORK/before/$f"; done
F2="$(python3 -c "import json; print(json.load(open('$HERE/tripo.json'))['arcProof']['f2']['file'])")"
F2COPY="$(mktemp -d /tmp/vince_pick_f2.XXXXXX)/F2.png"; cp "references/approved/$F2" "$F2COPY"
python3 - "$WORK/pick/faces.json" <<'P'
import json, sys
sys.path.insert(0, 'pipeline/heads/vince/tripo'); import eye_turn
T = json.load(open('pipeline/heads/vince/tripo/tripo.json')); M = T['openingProof']; F = json.load(open('pipeline/heads/vince/presets.json'))['faces']
turn = {'yawDeg': M['turnDeg'], 'pitchDeg': 0, 'neckShare': M['neckShare']}
faces = {'laugh': T['toothpick']['faces']['laughAtJaw050'], 'rest': F['rest'], 'scowl': F['scowl'], 'sideEye': F['sideEye']}
json.dump({k: {'shapes': w, 'eyes': eye_turn.turns(w), 'gameTurn': turn} for k, w in faces.items()}, open(sys.argv[1], 'w'))
P
SHOT="$(python3 -c "
import json; T = json.load(open('$HERE/tripo.json')); L = T['lowerRowProof']; A = T['arcProof']
print('--litonly 1 --place 0,1.2,0.9 --aim %s --fov %r --name seat3x --place2 0,1.2,0.9 --aim2head %s --aim2follows 1 --fov2 %r --name2 mouth6x' % (','.join(repr(v) for v in A['aim3M']), A['fov3Deg'], ','.join(repr(v) for v in L['aimHeadM']), L['fovDeg']))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"
( cd "$GAME"
  for b in before shell; do
    cp "$ROOT/$WORK/$b/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$ROOT/$WORK/$b/vince-head.film.glb" public/assets/men/vince-head.film.glb
    for t in film rough; do
      mkdir -p "$ROOT/$WORK/$b/pick/$t"
      node src/world/bench/holes.mjs --tier $t $SHOT --ride file --out "$ROOT/$WORK/$b/pick/$t" --faces "$(cat "$ROOT/$WORK/pick/faces.json")" > "$ROOT/$WORK/$b/pick/$t.log" 2>&1
    done
  done )
python3 - "$GAME" "$WORK/pick/game.json" <<'P'
import json, subprocess, sys
g, out = sys.argv[1:3]
def git(*a): return subprocess.run(["git", *a], cwd=g, capture_output=True, text=True).stdout.strip()
json.dump({"scratchWorktreeCommit": git("rev-parse", "HEAD"), "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines(),
           "note": "the scratch worktree is the joined game with this bench tool added (src/world/bench/holes.mjs, copied there from pipeline/heads/vince/tripo/holes.mjs of this commit) and the head's two files replaced by each build's in turn; the shapes are set on the head as given and each eyeball is turned by the two angles eye_turn.py gives for the weights; no tick runs and no blink of the game's is drawn",
           "placeM": [0, 1.2, 0.9]}, open(out, "w"), indent=1)
P
python3 $HERE/pick_sheet.py "$WORK" "$OUT" "$BEFORE" "$F2COPY"
