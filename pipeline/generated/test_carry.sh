#!/usr/bin/env bash
# The test of what a delivered file needs and the stand-in does not have: its own UV and images carried through the
# reduction, another axis up, a rig of its own. No delivered file is here yet, so the test files are made from the
# Hunyuan3D-2mv stand-in (Tencent Hunyuan 3D 2.0 Community License; stand-in, never shipped; the test files stay
# under /tmp and are never committed: sha256 and size are recorded).
#
#   bash pipeline/generated/test_carry.sh            # OUT=/tmp/gen/uvtest
#
# 1  the stand-in itself, built again: its two files must have the sha256 of Pass 2's record (the new code leaves the
#    path with no UV, no turn and no rig as it was)
# 2  four test files (make_uv_test.py): y up; x up; z up; y up with 3 bones and a clip of its own
# 3  each checked on arrival, built twice (film and rough), bytes against 10,000,000
# 4  check_colour_carry.py: how far off the colour under each point's UV is, along the surface (the build bakes the
#    file's images onto a layout made for the thinned mesh; GEN_COLOUR=carried in the environment builds the file's
#    own layout as it came through the thinning instead, for the same measure)
# 5  check_turn.py: the turned and the rigged builds against the y-up build
# Every number printed is MEASURED on the files named. Nothing here says how a man looks.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"; OUT="${OUT:-/tmp/gen/uvtest}"; BLENDER="${BLENDER:-$REPO/.tools/blender/blender}"
SRC=/tmp/gen/sal_body_apose_fb.hy2mv.shape.glb; mkdir -p "$OUT"
echo "code commit $(git -C "$REPO" rev-parse HEAD); uncommitted changes: $(git -C "$REPO" status --short | wc -l) lines; $(TZ=America/Boise date '+%b %-d, %-I:%M %p MT')"
echo "== 1 the stand-in, built again"
OUT="$OUT/standin" bash "$HERE/build_body.sh" sal > "$OUT/standin.log" 2>&1; echo "exit $?" >> "$OUT/standin.log"; grep "^film\|^rough\|^exit" "$OUT/standin.log" | cut -c1-140
grep "^rough body" "$OUT/standin.log" | cut -c1-400
# the rough tier is the joined body since Pass 5 (2 meshes); the five-mesh rough file of Pass 2 is built beside it with GEN_JOIN=0 and held to that record
GEN_JOIN=0 OUT="$OUT/standin_unjoined" bash "$HERE/build_body.sh" sal > "$OUT/standin_unjoined.log" 2>&1; echo "exit $?" >> "$OUT/standin_unjoined.log"
for t in film:standin:541a8d2977945d9fafcebaacbfa66c3f972be28b528abf5101215468afc939c8 film:standin_unjoined:541a8d2977945d9fafcebaacbfa66c3f972be28b528abf5101215468afc939c8 rough:standin_unjoined:d16fffc85316f11b8fc3c0e8cf4e76b84f1dd602124221db79f647f14297ff60; do
  IFS=: read -r tier dir want <<< "$t"; s=$(sha256sum < "$OUT/$dir/sal-body.gen.$tier.glb" | cut -d' ' -f1); echo "  $tier ($dir$([ "$dir" = standin ] || echo ", GEN_JOIN=0")) against Pass 2's record: $([ "$s" = "$want" ] && echo SAME || echo DIFFERENT)"
done
for v in ${TESTS:-y: x: z: y:rig}; do
  u=${v%%:*}; r=${v##*:}; n=test_$u$r; f="$OUT/$n.glb"
  echo "== 2-5 test file $n (up $u${r:+, with a rig of its own})"
  [ -f "$f" ] || "$BLENDER" --background --factory-startup --python "$HERE/make_uv_test.py" -- "$SRC" "$f" 150000 2048 $u $r > "$OUT/make_$n.log" 2>&1
  python3 "$HERE/check_arrival.py" sal "$f" --json "$OUT/arrival.$n.json" > "$OUT/arrival.$n.txt"; grep "bytes / sha256\|own rig\|up axis\|NOTE\|STOP" "$OUT/arrival.$n.txt" | cut -c1-240
  RAW="$f" OUT="$OUT/b_$n" GEN_FROM=1 bash "$HERE/build_body.sh" sal > "$OUT/build.$n.log" 2>&1; echo "exit $?" >> "$OUT/build.$n.log"
  grep "^film\|^rough\|^  film\|^  rough\|^exit" "$OUT/build.$n.log" | cut -c1-400; grep -h "PREP dropped\|PREP turned" "$OUT/b_$n/prep.log" | head -2
  for t in film rough; do
    python3 "$HERE/check_colour_carry.py" "$OUT/b_$n/sal-body.gen.$t.glb" "$OUT/b_$n/sal-body.gen.$t.glb.from.npz" "$OUT/b_$n/fit.json" "$f.json" "$OUT/carry.$n.$t.json" sal > "$OUT/carry.$n.$t.txt" 2>&1 || tail -3 "$OUT/carry.$n.$t.txt"
    python3 - "$OUT/carry.$n.$t.json" "$t" <<'P'
import json, sys; c = json.load(open(sys.argv[1])); p, m, s, o, l = (c[k] for k in ("points", "trianglesMiddle", "pointsOnSeams", "pointsOffSeams", "ifTheLayoutWereLost"))
print(f"  {sys.argv[2]} colour off along the surface: points median {p['medianMm']} mm, p95 {p['p95Mm']}, p99 {p['p99Mm']}, {100 * p['shareOver10Mm']:.2f} % over 10 mm, worst {p['worstMm']} mm (the {s['count']} points on seams: {100 * s['shareOver10Mm']:.2f} % over 10 mm, worst {s['worstMm']}; the {o['count']} off seams: {100 * o['shareOver10Mm']:.2f} %, worst {o['worstMm']}); aim (under 1 % over 10 mm, worst under 20 mm) {'met' if c['aim']['met'] else 'NOT met'}; triangle middles median {m['medianMm']}, p95 {m['p95Mm']}, worst {m['worstMm']}; if the layout were lost: median {l['medianMm']} mm, {100 * l['shareOver10Mm']:.1f} % over 10 mm")
P
  done
  [ "$n" = test_y ] || python3 "$HERE/check_turn.py" "$OUT/b_test_y" "$OUT/b_$n" sal "$OUT/turn.$n.json" | sed 's/^/  /'
done
find "$HERE" -name __pycache__ -exec rm -rf {} + 2>/dev/null
echo "done $(TZ=America/Boise date '+%-I:%M %p MT'); records in $OUT"
