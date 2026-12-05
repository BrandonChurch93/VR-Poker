#!/usr/bin/env bash
# One command for a man's generated mesh, from the file as it arrives to the numbers of Pass 1:
#
#   bash pipeline/generated/arrive.sh <sal|vince|donnie> [body.glb] [--head head.glb]
#
# With no file, the newest .glb in /tmp/gen/arrivals/<man>/ is taken (ARRIVALS=<folder> to change the folder), and the
# newest .glb in /tmp/gen/arrivals/<man>/head/ as the man's head file if there is one. A head file is checked and
# recorded (step 1b) and nothing is built from it: the body goes on with OUR head on the mount. A head file with no
# body file gets step 1b alone.
# Steps, each printing what it MEASURED:
#   1 check_arrival.py   triangles and points, bounds and height, texture sizes and maps, one mesh or several, open
#                        edges, whether the arms are clear of the trunk, legs apart, up and front axes. A STOP ends here.
#                        Then one line names the axis taken (up, toes) and whether the file is turned into our frame.
#   1b check_arrival.py --head   the head file, if one came: the same file, mesh, box and texture numbers, no stance
#   2 build_body.sh      the mesh on OUR skeleton with OUR hands (film and rough), built twice and compared
#   3 measure_body.py    all the man's performances: pass-through and cloth stretch (QUICK=N plays every Nth step)
#   4 capture_seat.mjs   seat still from the player's eye and its plate (only where men.json says seatScene: today Sal;
#                        only from a commit with no uncommitted change; SEAT=0 skips it)
#   5 seat_metrics.py    the widths on rows 700/760/820/840 against V1 and the six colour patch distances
# Everything is written under OUT (default /tmp/gen/arrive_<man>), outside public/ and outside the repository.
# V1 is read from a copy (V1=/tmp/approved_copy/V1.png); references/approved is never read or written here.
set -euo pipefail
MAN="${1:?man: sal, vince or donnie}"; shift; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
ARR="${ARRIVALS:-/tmp/gen/arrivals}/$MAN"; FILE=""; HEADFILE=""
while [ $# -gt 0 ]; do
  if [ "$1" = --head ]; then HEADFILE="${2:?--head needs a file}"; shift 2; else FILE="$1"; shift; fi
done
[ -n "$FILE" ] || FILE="$(ls -t "$ARR"/*.glb 2>/dev/null | head -1 || true)"
[ -n "$HEADFILE" ] || HEADFILE="$(ls -t "$ARR"/head/*.glb 2>/dev/null | head -1 || true)"
OUT="${OUT:-/tmp/gen/arrive_$MAN}"; mkdir -p "$OUT"; SITE="${SITE:-/tmp/wt-sal}"; V1="${V1:-/tmp/approved_copy/V1.png}"
head_check() {
  [ -n "$HEADFILE" ] || { echo "== 1b head file: none came for $MAN (looked in $ARR/head/)"; return 0; }
  [ -f "$HEADFILE" ] || { echo "== 1b head file: $HEADFILE is not there"; return 0; }
  echo "== 1b head file, checked and recorded, nothing built from it: $HEADFILE"
  python3 "$HERE/check_arrival.py" "$MAN" --head "$HEADFILE" --json "$OUT/arrival_head.json" || echo "  (the head file has a STOP; the body's steps go on)"
}
if [ -z "$FILE" ] || [ ! -f "$FILE" ]; then
  echo "no body .glb for $MAN: put it in $ARR/ or name it"; head_check; [ -n "$HEADFILE" ] && exit 0 || exit 2
fi
row() { python3 -c "import json; print(json.load(open('$HERE/men.json'))['$MAN']['$1'])"; }
echo "== 1 arrival check: $FILE"
python3 "$HERE/check_arrival.py" "$MAN" "$FILE" --json "$OUT/arrival.json"
python3 - "$OUT/arrival.json" <<'P'
import json, sys; b = json.load(open(sys.argv[1]))["mesh_part"]["box"]; ours = b["up_axis"] == "+y" and b["toes_point_to"] == "+z"
print(f"  axis taken: up {b['up_axis']}, toes to {b['toes_point_to']} in the file: " + ("our frame already, nothing is turned" if ours else "turned into our frame (+y up, +z front) before the fit, the thinning and the bind, by a whole-number turn: the values change column and sign, none is computed (test_axis.sh: the same bytes as the y-up file's build)"))
P
head_check
echo "== 2 on our skeleton (colour: the file's own images on its own UV where it has them, else projected from the derived working inputs; the lines under each file say which. A rig or clips of the file's own are dropped, a file with another axis up is turned)"
RAW="$FILE" OUT="$OUT/build" bash "$HERE/build_body.sh" "$MAN"
python3 - "$OUT/build/record.film.json" <<'P'
import json, sys; r = json.load(open(sys.argv[1]))
print("  film file", r["bytes"], "bytes,", r["trianglesTotal"], "triangles;", r["performances"], "performances and the skeleton the same as the base file:", r["sameAsBase"])
for k, v in (r.get("envelope") or {}).items():
    if "ratioMean" in v: print(f"  shape to the hand-built body's, {k}: generated radius x{v['ratioMean']} on average ({v['ratioLeast']} to {v['ratioMost']})")
P
echo "== 3 the performances"
if [ "$MAN" = sal ]; then HEAD="${BASE:-/tmp/gen/base}/sal-head.film.glb"; else HEAD=-; fi
TZ_="$(row tableZ)"; [ "$TZ_" = None ] && TZ_=-
python3 "$HERE/measure_body.py" "$OUT/build/$MAN-body.gen.film.glb" "$HEAD" "$MAN" "$TZ_" "$OUT/metrics.json" ${QUICK:-1}
[ "$HEAD" = - ] && echo "  (no head of ours and no table place for $MAN yet: hand-in-head and through-table are not measured)"
if [ "$(row seatScene)" != True ] || [ "${SEAT:-1}" = 0 ]; then
  echo "== 4, 5 seat still: not drawn ($MAN has no seat scene with a built head today, or SEAT=0)"; exit 0
fi
if [ -n "$(git -C "$REPO" status --short)" ]; then echo "== 4, 5 seat still: not drawn, the tree has uncommitted changes (a proof is drawn from a commit)"; exit 0; fi
echo "== 4 seat still from the player's eye (film, 2720x1530) and its plate"
MEN_DIR="$OUT/men/assets/men"; mkdir -p "$MEN_DIR"
cp "$OUT/build/$MAN-body.gen.film.glb" "$MEN_DIR/$MAN-body.film.glb"; cp "$OUT/build/$MAN-body.gen.rough.glb" "$MEN_DIR/$MAN-body.rough.glb"
cp "${BASE:-/tmp/gen/base}/$MAN-head.film.glb" "${BASE:-/tmp/gen/base}/$MAN-head.rough.glb" "$MEN_DIR/"
(cd "$SITE" && node "$HERE/capture_seat.mjs" --site "$SITE" --men "$OUT/men" --out "$OUT/seat" --shots "${SHOTS:-rest,plate}" > "$OUT/seat.log" 2>&1) || { tail -5 "$OUT/seat.log"; exit 1; }
echo "== 5 the same numbers as Pass 1"
python3 "$HERE/seat_metrics.py" "$OUT/seat" "$V1" "$OUT/seat_metrics.json" "$MAN, $(basename "$FILE")"
