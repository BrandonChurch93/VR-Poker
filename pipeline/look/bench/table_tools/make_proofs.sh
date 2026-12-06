#!/usr/bin/env bash
# The table unit's fixed test views, drawn from a clean commit, each beside its approved picture.
#   bash pipeline/look/bench/table_tools/make_proofs.sh table_pass19
# 1. Refuses to run unless `git status --porcelain` is empty: the proofs are of exactly HEAD.
# 2. Draws table.top, room.v1, room.v2 and room.v3 at the film tier (2720x1530) and the rough tier
#    (1280x720) with src/world/bench/still.mjs into out/work/table_proofs/<pass>/ (git-ignored, so the
#    tree stays clean while the stills are drawn). At most 2 drawings at a time.
# 3. Copies the approved pictures to /tmp/approved/ and reads only the copies.
# 4. make_sheets.py puts each still beside its approved picture (build left, approved right), cuts the
#    3x crops, measures them, and writes everything with a .record.json into pipeline/look/bench/<pass>/.
set -euo pipefail
PASS="${1:?usage: make_proofs.sh <pass folder name>}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
if [ -n "$(git status --porcelain)" ]; then
  echo "make_proofs: the tree is not clean; commit first." >&2
  git status --short | head -20 >&2
  exit 1
fi
FULL="$(git rev-parse HEAD)"
WORK="out/work/table_proofs/$PASS"
OUT="pipeline/look/bench/$PASS"
PRESET="${TABLE_PROOF_PRESET:-hand.before-draw}"
FRAME="${TABLE_PROOF_FRAME:-33}"
rm -rf "$WORK"
mkdir -p "$WORK" /tmp/approved
for k in T V1 V2 V3; do cp "references/approved/VR Poker - R4 $k - 2720x1530.png" "/tmp/approved/$k.png"; done

draw() { # view tier format name
  node src/world/bench/still.mjs --view "$1" --tier "$2" --format "$3" --preset "$PRESET" --frame "$FRAME" --out "$WORK/$4.png" >"$WORK/$4.log" 2>&1 \
    || { echo "make_proofs: $4 failed" >&2; tail -20 "$WORK/$4.log" >&2; return 1; }
}
# Two at a time, never more.
pair() { draw "$1" "$2" "$3" "$4" & local a=$!; draw "$5" "$6" "$7" "$8" & local b=$!; wait $a; wait $b; }
pair table.top film 2720x1530 top_film   room.v1 film 2720x1530 v1_film
pair room.v2  film 2720x1530 v2_film    room.v3 film 2720x1530 v3_film
pair table.top rough 1280x720 top_rough room.v1 rough 1280x720 v1_rough
pair room.v2  rough 1280x720 v2_rough   room.v3 rough 1280x720 v3_rough

# The two close views the page has no camera for (crops.json, "closes"): still.mjs's free camera.
close() { # name tier format
  local nums; nums="$(python3 -c "
import json,sys
c=[c for c in json.load(open('pipeline/look/bench/table_tools/crops.json'))['closes'] if c['name']==sys.argv[1]][0]
print(','.join(map(str,c['place'])), ','.join(map(str,c['aim'])), c['fov'])" "$1")"
  set -- "$1" "$2" "$3" $nums
  node src/world/bench/still.mjs --view table.top --place "$4" --aim "$5" --fov "$6" --tier "$2" --format "$3" --preset "$PRESET" --frame "$FRAME" --out "$WORK/$1_$2.png" >"$WORK/$1_$2.log" 2>&1 \
    || { echo "make_proofs: $1_$2 failed" >&2; tail -20 "$WORK/$1_$2.log" >&2; return 1; }
}
close side film 2720x1530 & c1=$!; close crate film 2720x1530 & c2=$!; wait $c1; wait $c2
close side rough 1280x720 & c1=$!; close crate rough 1280x720 & c2=$!; wait $c1; wait $c2

# The tree must still be exactly the commit.
if [ -n "$(git status --porcelain)" ]; then echo "make_proofs: the tree changed while drawing." >&2; exit 1; fi
if grep -l '+changes' "$WORK"/*.record.json >/dev/null 2>&1; then echo "make_proofs: a record says +changes." >&2; exit 1; fi

mkdir -p "$OUT"
python3 pipeline/look/bench/table_tools/make_sheets.py --work "$WORK" --out "$OUT" --commit "$FULL" --approved /tmp/approved --preset "$PRESET" --frame "$FRAME"
echo "make_proofs: wrote $OUT from $FULL"
