#!/usr/bin/env bash
# The skin behind the lips as the seat sees it, counted (lead's B1855 (4)(b)): at the laugh's peak and at speech's widest
# shape, both tiers, 26.3 degrees upright; the bar is no more px than the pair before in any still (behind_px.json).
#   bash pipeline/heads/vince/tripo/behind_px.sh <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <folder with the pair> <out json>
# Commit the code first: the rows name the commit and its count of changes. Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; OUT="${3:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/behind_px"; rm -rf "$WORK"; mkdir -p "$WORK"
J=pipeline/heads/vince/tripo/behind_px.json
FACES="$(python3 -c "import json,sys; print(json.dumps(json.load(open(sys.argv[1]))['faces']))" $J)"
PLACE="$(python3 -c "import json,sys; print(','.join(str(x) for x in json.load(open(sys.argv[1]))['place']))" $J)"; AIM="$(python3 -c "import json,sys; print(','.join(str(x) for x in json.load(open(sys.argv[1]))['aimHead']))" $J)"
PX="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['px'])" $J)"; FOV="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['uprightDeg'])" $J)"
cp pipeline/heads/vince/tripo/holes.mjs "$GAME/src/world/bench/holes.mjs"
GAMEC="$(git -C "$GAME" rev-parse HEAD)"
cd "$GAME"; cp "$PAIR/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$PAIR/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
for t in film rough; do
  node src/world/bench/holes.mjs --tier $t --litonly 1 --px "$PX" --place "$PLACE" --aim -0.83,1.285,0.0 --fov "$FOV" --name x --only nothing --place2 "$PLACE" --aim2head "$AIM" --aim2follows 1 --fov2 "$FOV" --name2 at26p3 --ride file --out "$WORK/$t" --faces "$FACES" > "$WORK/$t.log" 2>&1 &
done
wait
cd "$ROOT"; python3 pipeline/heads/vince/tripo/behind_px.py "$WORK" "$OUT" "$NOW" "$CH" "$GAMEC"
