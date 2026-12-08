#!/usr/bin/env bash
# His file at the two ticks through two drawers (lead's B2685 (a), (4)); his_drawers.json says what is drawn and read.
#   bash pipeline/heads/vince/tripo/his_drawers.sh <scratch worktree of the game> <Brandon's file, outside this tree> <folder with the pair> <work folder holding the pair's nolook/ stills> <tick held on the player> <tick at his cards> <sheet's name without .jpg>
# Draws four stills with cards_cells.mjs, two at a time: his file at each tick as the loader gives it and through the
# page's own change for the mesh named head. No head file is written and none is laid into the scratch worktree.
# HIS_DRAWERS_WORK names another work folder and HIS_DRAWERS_OUT another sheets' folder (a trial run before the commit).
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="$(readlink -f "${1:?the scratch worktree}")"; SRC="$(readlink -f "${2:?his file}")"; PAIRP="${3:?the folder with the pair}"; PW="$(readlink -f "${4:?the work folder of the pair}")"; TP="${5:?tick}"; TC="${6:?tick}"; SHEET="${7:?the name of the sheet}"
export PYTHONDONTWRITEBYTECODE=1
NOW="$(git rev-parse HEAD)"; HERE=pipeline/heads/vince/tripo; J=$HERE/lid_cards_px.json; SOUT="${HIS_DRAWERS_OUT:-pipeline/look/bench/vince_head_tripo}"
[ -e "$SOUT/$SHEET.jpg" ] && { echo "$SOUT/$SHEET.jpg stands; name another" >&2; exit 4; }
for n in player cards; do for t in film rough; do [ -s "$PW/nolook/$t.$n.json" ] || { echo "$PW/nolook/$t.$n.json is not there" >&2; exit 5; }; done; done
WORK="${HIS_DRAWERS_WORK:-$(pwd)/out/work/vince_tripo/${NOW:0:8}/hisdrawers}"; rm -rf "$WORK"; mkdir -p "$WORK/loader" "$WORK/page"
g() { python3 -c "import json,sys; v=json.load(open(sys.argv[1]))[sys.argv[2]]; print(','.join(str(x) for x in v) if isinstance(v, list) else v)" $J "$1"; }
FRAME="$(python3 -c "
import json; F = json.load(open('$HERE/tripo.json'))['frame']; s = F['metresAUnit']
print(','.join(repr(x) for x in (s, F['middleX'], F['eyeLineY'], F['irisFrontZ'] - F['eyeballRadiusM'] / s)))")"
SHOT="--px $(g px) --place $(g place) --aimhead $(g aimHead) --fov 13.3"
cp $HERE/cards_cells.mjs "$GAME/src/world/bench/cards_cells.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for look in player:$TP cards:$TC; do
  n="${look%%:*}"; k="${look##*:}"
  ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier rough --out "$WORK/loader" --name "$n" --tick "$k" $SHOT --raw "$SRC" --rawframe "$FRAME" > "$WORK/loader.$n.log" 2>&1 ) &
  ( cd "$GAME" && node src/world/bench/cards_cells.mjs --tier rough --out "$WORK/page" --name "$n" --tick "$k" $SHOT --raw "$SRC" --rawframe "$FRAME" --rawpage 1 > "$WORK/page.$n.log" 2>&1 ) &
  wait
  for d in loader page; do [ -s "$WORK/$d/rough.$n.json" ] || { echo "$d $n: no reading; see $WORK/$d.$n.log" >&2; tail -5 "$WORK/$d.$n.log" >&2; exit 7; }; done
done
CH="$(git status --porcelain | wc -l)"
python3 -B $HERE/his_drawers.py "$WORK" "$PW" "$PAIRP" "$SRC" "$NOW" "$CH" "$GAMEC" "$SOUT" "$SHEET"
