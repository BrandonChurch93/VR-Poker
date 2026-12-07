#!/usr/bin/env bash
# The far eye's dark share at his cards (lead's B2502 (4)); far_eye_dark.json says what is read and holds the bar.
#   bash pipeline/heads/vince/tripo/far_eye_dark.sh <scratch worktree of the game> <Brandon's file, outside this tree> <folder with a pair> <out json> <tick at his cards>
# Draws three stills with cards_cells.mjs (the pair's two tiers, then his file as it came), at most two at a time; the
# scratch worktree's two head files are set back after. His file is read where it lies; nothing of the game's tree is changed.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; SRC="${2:?his file}"; PAIR="${3:?the folder with the pair}"; OUT="${4:?out json}"; TC="${5:?the tick at his cards}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json
WORK="${FAR_EYE_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/fareye}"; rm -rf "$WORK"; mkdir -p "$WORK/pair" "$WORK/his"
PAIR="$(readlink -f "$PAIR")"; SRC="$(readlink -f "$SRC")"
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--px $(g px) --place $(g place) --aimhead $(g aimHead) --fov 13.3"
cp $HERE/cards_cells.mjs "$GAME/src/world/bench/cards_cells.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
back() { git -C "$GAME" checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; }
trap back EXIT
cp "$PAIR/vince-head.film.glb" "$PAIR/vince-head.rough.glb" "$GAME/public/assets/men/"
for t in film rough; do ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier $t --out "$WORK/pair" --name cards --tick "$TC" $SHOT > "$WORK/pair.$t.log" 2>&1 ) & done; wait
for t in film rough; do [ -s "$WORK/pair/$t.cards.json" ] || { echo "$t: no reading; see $WORK/pair.$t.log" >&2; tail -5 "$WORK/pair.$t.log" >&2; exit 7; }; done
( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier rough --out "$WORK/his" --name cards --tick "$TC" $SHOT --raw "$SRC" --rawframe "$FRAME" > "$WORK/his.log" 2>&1 )
[ -s "$WORK/his/rough.cards.json" ] || { echo "his file: no reading; see $WORK/his.log" >&2; tail -5 "$WORK/his.log" >&2; exit 7; }
back
python3 -B $HERE/far_eye_dark.py "$WORK" "$PAIR" "$SRC" "$OUT" "$NOW" "$CH" "$GAMEC" "$TC"
