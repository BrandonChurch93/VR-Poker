#!/usr/bin/env bash
# The axis test (lead, B392 point 3): one file, written with another axis up by an exact turn, must build to the same
# bytes as the file itself.
#
#   OUT=/tmp/gen/pass5 bash pipeline/generated/test_axis.sh      # OUT: a test_carry.sh folder (test_y.glb and b_test_y)
#
# exact_turn.py writes test_y.glb again with z up and with x up: the float32 values of the places and the normals
# change column and sign, no value is computed, so the turned file holds the very same man. Each turned file is
# checked on arrival (which prints the axis found), built twice by build_body.sh, and its film and rough files are
# compared byte for byte with the y-up build's. Every line printed is MEASURED on the files named.
# The test files are made from the Hunyuan3D-2mv stand-in (Tencent Hunyuan 3D 2.0 Community License; stand-in, never
# shipped); they stay under /tmp and are never committed.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"; OUT="${OUT:-/tmp/gen/uvtest}"; Y="$OUT/test_y.glb"; FAIL=0
echo "code commit $(git -C "$REPO" rev-parse HEAD); uncommitted changes: $(git -C "$REPO" status --short | wc -l) lines; $(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"
[ -f "$Y" ] && [ -f "$OUT/b_test_y/sal-body.gen.film.glb" ] || { echo "needs $Y and its build in $OUT/b_test_y: run test_carry.sh with the same OUT first"; exit 2; }
echo "y-up file $Y: $(stat -c %s "$Y") bytes, sha256 $(sha256sum < "$Y" | cut -d' ' -f1)"
for t in film rough; do echo "  y-up build, $t: $(stat -c %s "$OUT/b_test_y/sal-body.gen.$t.glb") bytes, sha256 $(sha256sum < "$OUT/b_test_y/sal-body.gen.$t.glb" | cut -d' ' -f1)"; done
for u in z x; do
  n=test_${u}_exact; f="$OUT/$n.glb"
  echo "== the same file with $u up, turned exactly"
  python3 "$HERE/exact_turn.py" "$Y" "$f" $u | sed 's/^/  /'; echo "  $(stat -c %s "$f") bytes, sha256 $(sha256sum < "$f" | cut -d' ' -f1)"
  python3 "$HERE/check_arrival.py" sal "$f" --json "$OUT/arrival.$n.json" > "$OUT/arrival.$n.txt"; grep "up axis\|NOTE\|STOP" "$OUT/arrival.$n.txt" | cut -c1-240
  RAW="$f" OUT="$OUT/b_$n" GEN_FROM=1 bash "$HERE/build_body.sh" sal > "$OUT/build.$n.log" 2>&1; echo "exit $?" >> "$OUT/build.$n.log"
  grep "^film\|^rough:\|^exit" "$OUT/build.$n.log" | cut -c1-150; grep -h "PREP turned" "$OUT/b_$n/prep.log" | head -1 | sed 's/^/  /'
  for t in film rough; do
    a=$(sha256sum < "$OUT/b_test_y/sal-body.gen.$t.glb" | cut -d' ' -f1); b=$(sha256sum < "$OUT/b_$n/sal-body.gen.$t.glb" | cut -d' ' -f1)
    if [ "$a" = "$b" ]; then echo "  $t, $u up against y up: SAME bytes"; else echo "  $t, $u up against y up: DIFFERENT ($b)"; FAIL=1; fi
  done
done
find "$HERE" -name __pycache__ -exec rm -rf {} + 2>/dev/null
echo "done $(TZ=America/Boise date '+%-I:%M %p MT'); axis test: $([ $FAIL = 0 ] && echo "all four files the SAME bytes as the y-up build's" || echo "a DIFFERENCE, see above")"; exit $FAIL
