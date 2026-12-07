#!/usr/bin/env bash
# The eyes with no look and no shape (lead's B2548 (4)); no_look.json says what is read.
#   bash pipeline/heads/vince/tripo/no_look.sh <scratch worktree of the game> <Brandon's file, outside this tree> <folder with a pair> <out rows json> <tick held on the player> <tick at his cards> [<sheet's name without .jpg> <key file, outside the tree>]
# Draws ten stills with cards_cells.mjs, at most two at a time: each tier of the pair at each tick with the page's look
# and with no look and no shape, then his file as it came at each tick. The scratch worktree's two head files are set back
# after. With a sheet's name and a key file the by-lot sheet and its record are written into pipeline/look/bench/vince_head_tripo
# (NO_LOOK_OUT names another folder: a trial); a sheet already there is not drawn again. NO_LOOK_PX names another size of
# a still and NO_LOOK_WORK another work folder (a trial run before the commit; the reading is drawn with neither).
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; SRC="${2:?his file}"; PAIR="${3:?the folder with the pair}"; OUT="${4:?out json}"; TP="${5:?the tick held on the player}"; TC="${6:?the tick at his cards}"; SHEET="${7:-}"; KEY="${8:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json; SOUT="${NO_LOOK_OUT:-pipeline/look/bench/vince_head_tripo}"
if [ -n "$SHEET" ]; then
  [ -n "$KEY" ] || { echo "a sheet needs a key file" >&2; exit 4; }
  [ -e "$SOUT/$SHEET.jpg" ] && { echo "$SOUT/$SHEET.jpg stands; name another" >&2; exit 4; }
  case "$(readlink -f "$KEY")" in "$ROOT"/*) echo "the key file must stand outside the tree" >&2; exit 4;; esac
fi
WORK="${NO_LOOK_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/nolook}"; rm -rf "$WORK"; mkdir -p "$WORK/look" "$WORK/nolook" "$WORK/his"
PAIRP="$3"; PAIR="$(readlink -f "$PAIR")"; SRC="$(readlink -f "$SRC")"
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--px ${NO_LOOK_PX:-$(g px)} --place $(g place) --aimhead $(g aimHead) --fov 13.3"
cp $HERE/cards_cells.mjs "$GAME/src/world/bench/cards_cells.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
back() { git -C "$GAME" checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; }
trap back EXIT
cp "$PAIR/vince-head.film.glb" "$PAIR/vince-head.rough.glb" "$GAME/public/assets/men/"
for kind in look nolook; do
  NL=""; [ $kind = nolook ] && NL="--nolook 1"
  for look in player:$TP cards:$TC; do
    n="${look%%:*}"; k="${look##*:}"
    for t in film rough; do ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier $t --out "$WORK/$kind" --name "$n" --tick "$k" $SHOT $NL --keepreads > "$WORK/$kind.$t.$n.log" 2>&1 ) & done; wait
    for t in film rough; do [ -s "$WORK/$kind/$t.$n.json" ] || { echo "$kind $t $n: no reading; see $WORK/$kind.$t.$n.log" >&2; tail -5 "$WORK/$kind.$t.$n.log" >&2; exit 7; }; done
  done
done
for look in player:$TP cards:$TC; do
  n="${look%%:*}"; k="${look##*:}"
  ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier rough --out "$WORK/his" --name "$n" --tick "$k" $SHOT --raw "$SRC" --rawframe "$FRAME" > "$WORK/his.$n.log" 2>&1 ) &
done; wait
for n in player cards; do [ -s "$WORK/his/rough.$n.json" ] || { echo "his file $n: no reading; see $WORK/his.$n.log" >&2; tail -5 "$WORK/his.$n.log" >&2; exit 7; }; done
back
CH="$(git status --porcelain | wc -l)"
python3 -B $HERE/no_look.py "$WORK" "$PAIRP" "$SRC" "$OUT" "$NOW" "$CH" "$GAMEC" "$SOUT" "$SHEET" "$KEY"
