#!/usr/bin/env bash
# The table from above and from the player's seat, with the lamp on and with the lamp out, from a clean
# commit, each beside its approved picture (T, V1), and 3x crops of the clear things and the felt by them.
#   bash pipeline/look/bench/table_tools/make_lamp_pairs.sh table_pass21
# The rules are make_proofs.sh's: the tree must be clean before and after, the stills are drawn into
# out/work/ (git-ignored), at most 2 drawings at a time, only /tmp copies of the approved pictures are read.
set -euo pipefail
PASS="${1:?usage: make_lamp_pairs.sh <pass folder name>}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
if [ -n "$(git status --porcelain)" ]; then
  echo "make_lamp_pairs: the tree is not clean; commit first." >&2
  git status --short | head -20 >&2
  exit 1
fi
FULL="$(git rev-parse HEAD)"
WORK="out/work/table_proofs/$PASS.lamp"
OUT="pipeline/look/bench/$PASS"
PRESET="${TABLE_PROOF_PRESET:-hand.before-draw}"
FRAME="${TABLE_PROOF_FRAME:-33}"
rm -rf "$WORK"
mkdir -p "$WORK" /tmp/approved
for k in T V1; do cp "references/approved/VR Poker - R4 $k - 2720x1530.png" "/tmp/approved/$k.png"; done

draw() { # view tier format lamp name
  node src/world/bench/still.mjs --view "$1" --tier "$2" --format "$3" --lamp "$4" --preset "$PRESET" --frame "$FRAME" --out "$WORK/$5.png" >"$WORK/$5.log" 2>&1 \
    || { echo "make_lamp_pairs: $5 failed" >&2; tail -20 "$WORK/$5.log" >&2; return 1; }
}
# Two at a time, never more.
two() { draw "$1" "$2" "$3" "$4" "$5" & local a=$!; draw "$6" "$7" "$8" "$9" "${10}" & local b=$!; wait $a; wait $b; }
two table.top rough 1280x720 1 top_rough_lamp1   room.v1 rough 1280x720 1 v1_rough_lamp1
two table.top rough 1280x720 0 top_rough_lamp0   room.v1 rough 1280x720 0 v1_rough_lamp0
two table.top film 2720x1530 1 top_film_lamp1    room.v1 film 2720x1530 1 v1_film_lamp1
two table.top film 2720x1530 0 top_film_lamp0    room.v1 film 2720x1530 0 v1_film_lamp0

if [ -n "$(git status --porcelain)" ]; then echo "make_lamp_pairs: the tree changed while drawing." >&2; exit 1; fi
if grep -l '+changes' "$WORK"/*.record.json >/dev/null 2>&1; then echo "make_lamp_pairs: a record says +changes." >&2; exit 1; fi

mkdir -p "$OUT"
python3 pipeline/look/bench/table_tools/make_lamp_sheets.py --work "$WORK" --out "$OUT" --commit "$FULL" --approved /tmp/approved --preset "$PRESET" --frame "$FRAME" ${TABLE_PROOF_BEFORE:+--before "$TABLE_PROOF_BEFORE"}
echo "make_lamp_pairs: wrote $OUT from $FULL"
