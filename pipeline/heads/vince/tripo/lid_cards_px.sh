#!/usr/bin/env bash
# The lids at his cards, counted (lead's B1946 (4), B2030 (2)): the far lid's lobe past the bridge of the nose and the near
# upper lid's nose end, at the faces' owner's view of Vince at his cards, 13.3 degrees upright, both tiers, at rest and at
# the look down of 0.18 and 0.45; the bar is his file as it came, at rest, in the same view by the same tool, plus the
# floor (the px that differ when the tool is run a second time on the same tree; each tier is drawn twice). At the look
# down each tier is counted against its own rest with the lead's gives (B2063 (2), (3)); lid_cards_px.json says how.
#   bash pipeline/heads/vince/tripo/lid_cards_px.sh <scratch worktree of the game; holes.mjs is copied into its src/world/bench> <folder with the pair> <Brandon's file> <out json> [<out json of the lower lid's kink>]
# Commit the code first: the rows name the commit and its count of changes. Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; SRC="${3:?his file}"; OUT="${4:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="$ROOT/out/work/vince_tripo/${NOW:0:8}/lid_cards_px"; rm -rf "$WORK"; mkdir -p "$WORK"
J=pipeline/heads/vince/tripo/lid_cards_px.json; HERE=pipeline/heads/vince/tripo
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
FACES="$(python3 -c "import json,sys; print(json.dumps(json.load(open(sys.argv[1]))['faces']))" $J)"
REST="$(python3 -c "import json,sys; print(json.dumps({'rest': json.load(open(sys.argv[1]))['faces']['rest']}))" $J)"
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
cp $HERE/holes.mjs "$GAME/src/world/bench/holes.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
SHOT="--litonly 1 --px $(g px) --place $(g place) --aim $(g aim) --fov $(g uprightDeg) --name x --only nothing --place2 $(g place) --aim2head $(g aimHead) --aim2follows 1 --fov2 $(g uprightDeg) --name2 at13p3 --ride file"
cd "$GAME"; cp "$PAIR/vince-head.film.glb" public/assets/men/vince-head.film.glb; cp "$PAIR/vince-head.rough.glb" public/assets/men/vince-head.rough.glb
node src/world/bench/holes.mjs --tier film $SHOT --out "$WORK/film" --faces "$FACES" > "$WORK/film.log" 2>&1 &
node src/world/bench/holes.mjs --tier rough $SHOT --out "$WORK/rough" --faces "$FACES" > "$WORK/rough.log" 2>&1 &
wait
node src/world/bench/holes.mjs --tier rough $SHOT --out "$WORK/again" --faces "$FACES" > "$WORK/again.log" 2>&1 &
node src/world/bench/holes.mjs --tier rough $SHOT --out "$WORK/his" --faces "$REST" --raw "$SRC" --rawframe "$FRAME" > "$WORK/his.log" 2>&1 &
wait
node src/world/bench/holes.mjs --tier film $SHOT --out "$WORK/filmagain" --faces "$FACES" > "$WORK/filmagain.log" 2>&1
cd "$ROOT"; python3 $HERE/lid_cards_px.py "$WORK" "$OUT" "$NOW" "$CH" "$GAMEC" "$(git hash-object "$PAIR/vince-head.film.glb")" "$(git hash-object "$PAIR/vince-head.rough.glb")" "$(sha256sum "$SRC" | cut -c1-64)"
RC=$?
# the near lower lid's kink at its lowest point (lead's B2030 (4)), read from the same pictures, where a fifth name is given
if [ -n "${5:-}" ]; then python3 $HERE/lid_kink_px.py "$WORK" "$5" "$NOW" "$CH" "$GAMEC" "$(git hash-object "$PAIR/vince-head.film.glb")" "$(git hash-object "$PAIR/vince-head.rough.glb")"; RC2=$?; else RC2=0; fi
exit $(( RC > RC2 ? RC : RC2 ))
