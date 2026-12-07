#!/bin/bash
# fold_plain.sh <tree of the game> <his file> <folder with the pair> <the work folder no_look.sh drew into> <out rows json> <tick held on the player> <tick at his cards> <sheet's name> <key file>
#
# A reading beside the row lid_fold_drawn (lead's B2502 (6), B2578 (3)): the pair with no look and no shape drawn once
# more with the mesh named head in a plain standard material (cards_cells.mjs --plain 1), both tiers, both ticks, into
# <work folder>/plain; then lid_fold_drawn.py reads all the folder's stills, and fold_plain_sheet.py lays a by-lot
# sheet (his file's still; the pair as the page draws it; the pair with the plain material) with its record into
# pipeline/look/bench/vince_head_tripo and its key into the key file, which must stand outside the tree. The work
# folder must hold no_look.sh's nolook/ and his/ stills of the same pair. No head file is written.
set -u
GAME="$(readlink -f "$1")"; SRC="$(readlink -f "$2")"; PAIRP="$3"; PAIR="$(readlink -f "$3")"; WORK="$(readlink -f "$4")"; OUT="$5"; TP="$6"; TC="$7"; SHEET="$8"; KEY="$9"
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json; SOUT=pipeline/look/bench/vince_head_tripo
[ -e "$SOUT/$SHEET.jpg" ] && { echo "$SOUT/$SHEET.jpg stands; name another" >&2; exit 4; }
case "$(readlink -f "$KEY")" in "$ROOT"/*) echo "the key file must stand outside the tree" >&2; exit 4;; esac
for n in player cards; do for f in nolook/film.$n nolook/rough.$n his/rough.$n; do [ -s "$WORK/$f.json" ] || { echo "$WORK/$f.json is not there" >&2; exit 5; }; done; done
rm -rf "$WORK/plain"; mkdir -p "$WORK/plain"
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
SHOT="--px $(g px) --place $(g place) --aimhead $(g aimHead) --fov 13.3"
cp $HERE/cards_cells.mjs "$GAME/src/world/bench/cards_cells.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
back() { git -C "$GAME" checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; }
trap back EXIT
cp "$PAIR/vince-head.film.glb" "$PAIR/vince-head.rough.glb" "$GAME/public/assets/men/"
for look in player:$TP cards:$TC; do
  n="${look%%:*}"; k="${look##*:}"
  for t in film rough; do ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier $t --out "$WORK/plain" --name "$n" --tick "$k" $SHOT --nolook 1 --plain 1 --keepreads > "$WORK/plain.$t.$n.log" 2>&1 ) & done; wait
  for t in film rough; do [ -s "$WORK/plain/$t.$n.json" ] || { echo "plain $t $n: no reading; see $WORK/plain.$t.$n.log" >&2; tail -5 "$WORK/plain.$t.$n.log" >&2; exit 7; }; done
done
back
CH="$(git status --porcelain | wc -l)"
python3 -B $HERE/lid_fold_drawn.py "$WORK" "$PAIRP" "$SRC" "$OUT" "$NOW" "$CH" "$GAMEC"; E=$?
[ $E = 0 ] || [ $E = 1 ] || exit $E
python3 -B $HERE/fold_plain_sheet.py "$WORK" "$PAIRP" "$SRC" "$OUT" "$NOW" "$CH" "$GAMEC" "$SOUT" "$SHEET" "$KEY" || exit $?
exit $E
