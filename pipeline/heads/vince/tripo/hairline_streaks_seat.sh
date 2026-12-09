#!/bin/bash
# hairline_streaks_seat.sh <game worktree of the heads' merge> <folder with a pair> <Brandon's file> <out json> <work dir>
# The streaks' row with the count from the seat told beside (lead's B2541 (3)): the game page of the worktree holds each
# tier of the pair at the page's rest face turned to the seat (holes.mjs, the game's bone turn of hairline_px.json) and
# dumps the head's points; hairline_streaks.py then reads the row as ever and draws the streak places through the seat's
# lens at 70, 26.3 and 13.3 degrees upright (hairline_streaks.json's fromTheSeat). The worktree's two head files are put
# back as its commit has them. The record names this tree's commit and its count of changes, and the worktree's commit.
GAME=${1:?the game worktree}; D=${2:?the folder with the pair}; HIS=${3:?his file}; OUT=${4:?the out json}; WORK=${5:?a work dir}
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../../../.." && pwd)"; export PYTHONDONTWRITEBYTECODE=1; mkdir -p "$WORK"
q() { python3 -c "import json, sys; v = json.load(open('$HERE/hairline_px.json'))
for k in sys.argv[1].split('.'): v = v[k]
print(v if isinstance(v, str) else json.dumps(v))" "$1"; }
FACE="$(python3 -c "import json; f = json.load(open('$HERE/hairline_px.json'))['boneTurn']['face']; f['rest']['dump'] = True; print(json.dumps(f))")"
SHOT="$(q boneTurn.shot)"; SHOT="${SHOT#--tier rough }"; SHOT="${SHOT/--px 1920/--px 960}"
cp "$HERE/holes.mjs" "$GAME/src/world/bench/holes.mjs"
for t in film rough; do cp "$D/vince-head.$t.glb" "$GAME/public/assets/men/vince-head.$t.glb" || exit 2; done
for t in film rough; do
  rm -rf "$WORK/seat.$t"; (cd "$GAME" && node src/world/bench/holes.mjs --tier $t $SHOT --out "$WORK/seat.$t" --faces "$FACE" > "$WORK/seat.$t.log" 2>&1)
  ls "$WORK/seat.$t"/$t.*.dump.json > /dev/null 2>&1 || { echo "no dump for $t: see $WORK/seat.$t.log"; git -C "$GAME" checkout -q -- public/assets/men/vince-head.rough.glb public/assets/men/vince-head.film.glb; exit 2; }
done
git -C "$GAME" checkout -q -- public/assets/men/vince-head.rough.glb public/assets/men/vince-head.film.glb
rm -rf "$WORK/seat"; mkdir -p "$WORK/seat"; for t in film rough; do cp "$WORK/seat.$t"/$t.*.dump.json "$WORK/seat.$t"/$t.*.rows.json "$WORK/seat/"; done
C=$(git -C "$ROOT" rev-parse HEAD); N=$(git -C "$ROOT" status --porcelain | wc -l)
python3 -B "$HERE/hairline_streaks.py" "$D" "$HIS" "$OUT" $C $N "$WORK/seat"; E=$?
python3 - "$OUT" "$(git -C "$GAME" rev-parse HEAD)" <<'P'
import json, sys
j = json.load(open(sys.argv[1])); j["theHeadsCommitDrawnOn"] = sys.argv[2]; j["ranThrough"] = "bash pipeline/heads/vince/tripo/hairline_streaks_seat.sh <game worktree> <folder with the pair> <Brandon's file> <out json> <work dir>"
json.dump(j, open(sys.argv[1], "w"), indent=1)
P
exit $E
