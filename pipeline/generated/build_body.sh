#!/usr/bin/env bash
# One command per man: a generated standing mesh -> a trial body file on OUR skeleton (film and rough), twice, and the
# two builds compared byte for byte. The trial file is a stand-in, never shipped, and is written OUTSIDE public/.
#
#   bash pipeline/generated/build_body.sh <sal|vince|donnie>
#
# The man's row in men.json gives his standing height, the triangles asked for and which hand-built meshes the
# generated cloth takes the place of. Needs (not in the repository):
#   RAW     the generated mesh           default: the newest .glb in /tmp/gen/arrivals/<man>/, else for Sal the Pass 1
#                                        stand-in /tmp/gen/sal_body_apose_fb.hy2mv.shape.glb (14,431,368 bytes)
#   RAWSHA  if set, RAW's sha256 is checked against it (set by default for the Pass 1 stand-in)
#   BASE    folder with <man>-body.film.glb and <man>-body.rough.glb of the hand-built man
#           default: Sal /tmp/gen/base (agent/blender-sal 2a7d9c65, `bash pipeline/blender/sal/make_body.sh quick`);
#           Vince and Donnie public/assets/men of this tree
#   OUT     where the work files and the trial files go          default /tmp/gen/work_<man>
#   MODE    pass2 (default) or pass1 (Pass 1's bind, for comparison)
set -euo pipefail
MAN="${1:-sal}"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
STANDIN=/tmp/gen/sal_body_apose_fb.hy2mv.shape.glb
NEWEST="$(ls -t "${ARRIVALS:-/tmp/gen/arrivals}/$MAN"/*.glb 2>/dev/null | head -1 || true)"
RAW="${RAW:-${NEWEST:-$STANDIN}}"; OUT="${OUT:-/tmp/gen/work_${MAN}}"; MODE="${MODE:-pass2}"
if [ "$MAN" = sal ]; then BASE="${BASE:-/tmp/gen/base}"; else BASE="${BASE:-$REPO/public/assets/men}"; fi
BLENDER="${BLENDER:-$REPO/.tools/blender/blender}"; IN="$HERE/inputs_derived/$MAN"
row() { python3 -c "import json,sys; print(json.load(open('$HERE/men.json'))['$MAN']['$1'])"; }
HEIGHT="$(row standingM)"; FILM="$(row film)"; ROUGH="$(row rough)"
if [ "$RAW" = "$STANDIN" ]; then RAWSHA="${RAWSHA:-55405ab899442612c7f7b00fb61b4f281498942bd2e2e1d7b0f9535db4250d1a}"; fi
if [ -n "${RAWSHA:-}" ]; then echo "$RAWSHA  $RAW" | sha256sum -c -; else echo "$RAW: sha256 $(sha256sum < "$RAW" | cut -d' ' -f1) ($(stat -c %s "$RAW") bytes), not checked against a record"; fi
# the rough tier's joined body (lead, B373 and B392): GEN_JOIN=cloth where the man's row has roughJoin, 0 otherwise or when asked
JOIN="${GEN_JOIN:-$(python3 -c "import json; print('cloth' if 'roughJoin' in json.load(open('$HERE/men.json'))['$MAN'] else '0')")}"; [ "$MODE" = pass1 ] && JOIN=0
if [ "$JOIN" = cloth ]; then ROUGH="${ROUGH_JOINED:-$(row roughJoined)}"; fi
export BLENDER
if [ "$MODE" = pass1 ]; then export GEN_WIDEN_SHARE="${GEN_WIDEN_SHARE:-0.5}"; FILM="${FILM1:-50600}"; ROUGH="${ROUGH1:-16000}"; fi
echo "man $MAN  standing $HEIGHT m  base $BASE  mode $MODE  out $OUT"
mkdir -p "$OUT"
one() { # $1 = folder
  mkdir -p "$1"
  python3 "$HERE/fit_body.py" "$RAW" "$BASE/$MAN-body.film.glb" "$HEIGHT" "$1" "$MAN" > "$1/fit.log"
  "$BLENDER" --background --python "$HERE/prep_mesh.py" -- "$1/fit.json" "$1/prep.film.npz" "$FILM" "$1/prep.rough.npz" "$ROUGH" > "$1/prep.log" 2>&1
  GEN_JOIN=0 python3 "$HERE/bind_body.py" "$1/fit.json" "$1/prep.film.npz" "$BASE/$MAN-body.film.glb" "$IN/apose_front.png" "$IN/apose_back.png" "$1/$MAN-body.gen.film.glb" 2048 "$1/record.film.json" "$MAN" "$MODE" > "$1/bind.film.log"
  GEN_JOIN="$JOIN" python3 "$HERE/bind_body.py" "$1/fit.json" "$1/prep.rough.npz" "$BASE/$MAN-body.rough.glb" "$IN/apose_front.png" "$IN/apose_back.png" "$1/$MAN-body.gen.rough.glb" 1024 "$1/record.rough.json" "$MAN" "$MODE" > "$1/bind.rough.log"
}
one "$OUT"; one "$OUT/again"
for t in film rough; do
  a=$(sha256sum < "$OUT/$MAN-body.gen.$t.glb" | cut -d' ' -f1); b=$(sha256sum < "$OUT/again/$MAN-body.gen.$t.glb" | cut -d' ' -f1)
  n=$(stat -c %s "$OUT/$MAN-body.gen.$t.glb"); [ "$n" -le 10000000 ] || OVERBYTES=1
  echo "$t: $n bytes  sha256 $a  second build $([ "$a" = "$b" ] && echo SAME || echo DIFFERENT:$b)  against repo.hostedFileMaxMb 10 (10,000,000 bytes): $([ "$n" -le 10000000 ] && echo under by $((10000000 - n)) || echo OVER by $((n - 10000000)))"
  python3 - "$OUT/record.$t.json" "$t" <<'P'
import json, sys; R = json.load(open(sys.argv[1])); x = R["texture"]; o = x.get("otherMaps") or {}; J = R.get("join") or {}
pages = {v["sharedPage"]: (k, v) for k, v in o.items()}
print(f"  {sys.argv[2]} colour: {x['kind']}; images in the file {R.get('imagesInTheFile', x.get('images', 1))}: base colour {x['px'][0]}x{x['px'][1]} {x['bytes']:,} bytes" + "".join(f"; {'+'.join(k for k, v in o.items() if v['sharedPage'] == sp)} {v['px'][0]}x{v['px'][1]} {v['bytes']:,} bytes" for sp, (_, v) in pages.items()) + (f"; roughness page for the joined parts, made here: {J['roughnessPageBytes']:,} bytes" if J.get("roughnessPageBytes") else "") + (f"; not carried: {x['notCarried']}" if x.get("notCarried") else ""))
P
done
python3 - "$OUT/record.rough.json" <<'P' || ROUGHOVER=1
import json, sys; r = json.load(open(sys.argv[1])); j = r.get("join")
if j:
    d = j["draws"]; b = j["budget"]
    print(f"rough body, joined: {r['meshes']} meshes with {r['materials']} materials ({', '.join(f'{k} {v}' for k, v in r['triangles'].items())}); draws {d['mainPass']} in the main pass, {d['lampShadowPass']} in the lamp's shadow pass once the loader reads extras.castShadow; {r['trianglesTotal']} triangles against {b['triangles']}: {'within' if b['within'] else 'OVER'}")
    sys.exit(0 if b["within"] is not False else 5)
else: print(f"rough body, not joined: {r.get('meshes')} meshes with {r.get('materials')} materials, {r['trianglesTotal']} triangles")
P
python3 - "$OUT/record.film.json" <<'P'
import json, sys; r = json.load(open(sys.argv[1])); b = r.get("budget") or {}
if b.get("triangles"):
    print(f"film body: {r['trianglesTotal']} triangles against the budget of {b['triangles']}: {'within' if b['within'] else 'OVER'}")
    sys.exit(0 if b["within"] else 3)
P
[ -z "${OVERBYTES:-}" ] || { echo "a trial file is over 10,000,000 bytes. Settings that make its images smaller (each is recorded in the file's record): GEN_Q_MAPS=80 (JPEG quality of the normal and roughness pages, 90 by default), GEN_Q_COLOUR (88), GEN_MAP_PX=1024 (largest side of a normal or roughness page), GEN_MAPS=normal (which maps are written)"; exit 4; }
[ -z "${ROUGHOVER:-}" ] || { echo "the joined rough body is over its triangle budget (men.json roughBudget): lower roughJoined or roughJoin"; exit 5; }
