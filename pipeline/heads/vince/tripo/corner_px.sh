#!/usr/bin/env bash
# Skin over the mouth's opening at its corners, counted against the pair before (lead's B1886 (3)): at the laugh's peak,
# from the seat and from the front, both tiers, 13.3 degrees upright; the bar is corner_px.json's px in each view.
#   bash pipeline/heads/vince/tripo/corner_px.sh <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <folder with the pair> <out json> [<folder that keeps the pair before's stills>]
# The pair before is taken from git at the commit corner_px.json names. Commit the code first: the rows name the commit
# and its count of changes. Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; OUT="${3:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/corner_px"; rm -rf "$WORK"; mkdir -p "$WORK/before" "$WORK/pair" "$WORK/was"
J=pipeline/heads/vince/tripo/corner_px.json
get() { python3 -c "import json,sys; v=json.load(open(sys.argv[1])); [v:=v[k] for k in sys.argv[2:]]; print(json.dumps(v) if isinstance(v,(dict,list)) else v)" $J "$@"; }
FACES="$(get faces)"; PLACE="$(get place | tr -d '[] ')"; PX="$(get px)"; FOV="$(get uprightDeg)"; WAS="$(get bar pairBefore)"; NAME="at${FOV/./p}"
for t in film rough; do git show "$WAS:pipeline/heads/vince/tripo/built/vince-head.$t.glb" > "$WORK/was/vince-head.$t.glb"; done
cp pipeline/heads/vince/tripo/holes.mjs "$GAME/src/world/bench/holes.mjs"
GAMEC="$(git -C "$GAME" rev-parse HEAD)"
cd "$GAME"
draw() { # <folder with a pair> <out folder>
  cp "$1/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$1/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
  for t in film rough; do
    node src/world/bench/holes.mjs --tier $t --litonly 1 --px "$PX" --place "$PLACE" --aim -0.83,1.285,0.0 --fov "$FOV" --name x --only nothing --place2 "$PLACE" --aim2head 0,-0.105,0.05 --aim2follows 1 --fov2 "$FOV" --name2 "$NAME" --ride file --out "$2/$t" --faces "$FACES" > "$2/$t.log" 2>&1 &
  done
  wait
}
# <4th, optional>: a folder that keeps the pair before's stills from one run to the next (they are drawn anew when the commit
# the bar names, holes.mjs, the faces or the camera of corner_px.json, or the game's tree is not what they were drawn with)
KEEP="${4:-}"; KEY="$WAS $(sha256sum < "$ROOT/pipeline/heads/vince/tripo/holes.mjs" | cut -c1-64) $(echo "$FACES $PLACE $PX $FOV" | sha256sum | cut -c1-64) $GAMEC"
if [ -n "$KEEP" ] && [ -f "$KEEP/key" ] && [ "$(cat "$KEEP/key")" = "$KEY" ]; then cp -r "$KEEP/film" "$KEEP/rough" "$WORK/before/"; else
  draw "$WORK/was" "$WORK/before"
  if [ -n "$KEEP" ]; then rm -rf "$KEEP"; mkdir -p "$KEEP"; cp -r "$WORK/before/film" "$WORK/before/rough" "$KEEP/"; echo "$KEY" > "$KEEP/key"; fi
fi
draw "$PAIR" "$WORK/pair"
cd "$ROOT"; python3 pipeline/heads/vince/tripo/corner_px.py "$WORK/before" "$WORK/pair" "$OUT" "$NOW" "$CH" "$GAMEC"
