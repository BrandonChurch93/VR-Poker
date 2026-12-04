#!/usr/bin/env bash
# One command per man: a generated standing mesh -> a trial body file on OUR skeleton (film and rough), twice, and the
# two builds compared byte for byte. The trial file is a stand-in, never shipped, and is written OUTSIDE public/.
#
#   bash pipeline/generated/build_body.sh sal
#
# Needs (not in the repository, sha256 checked here):
#   RAW   the generated mesh                     default /tmp/gen/sal_body_apose_fb.hy2mv.shape.glb  (14,431,368 bytes)
#   BASE  folder with <man>-body.film.glb, <man>-body.rough.glb, <man>-head.film.glb of the hand-built man
#         (Sal: agent/blender-sal 2a7d9c65, `bash pipeline/blender/sal/make_body.sh quick`)   default /tmp/gen/base
#   OUT   where the work files and the trial files go                                         default /tmp/gen/work_<man>
set -euo pipefail
MAN="${1:-sal}"; HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
RAW="${RAW:-/tmp/gen/${MAN}_body_apose_fb.hy2mv.shape.glb}"; BASE="${BASE:-/tmp/gen/base}"; OUT="${OUT:-/tmp/gen/work_${MAN}}"
BLENDER="${BLENDER:-$REPO/.tools/blender/blender}"; IN="$HERE/inputs_derived/$MAN"
declare -A HEIGHT=([sal]=1.494) RAWSHA=([sal]=55405ab899442612c7f7b00fb61b4f281498942bd2e2e1d7b0f9535db4250d1a)
declare -A FILM=([sal]=50600) ROUGH=([sal]=16000)
echo "${RAWSHA[$MAN]}  $RAW" | sha256sum -c -
mkdir -p "$OUT"
one() { # $1 = folder
  mkdir -p "$1"
  python3 "$HERE/fit_body.py" "$RAW" "$BASE/$MAN-body.film.glb" "${HEIGHT[$MAN]}" "$1" > "$1/fit.log"
  "$BLENDER" --background --python "$HERE/prep_mesh.py" -- "$1/fit.json" "$1/prep.film.npz" "${FILM[$MAN]}" "$1/prep.rough.npz" "${ROUGH[$MAN]}" > "$1/prep.log" 2>&1
  python3 "$HERE/bind_body.py" "$1/fit.json" "$1/prep.film.npz" "$BASE/$MAN-body.film.glb" "$IN/apose_front.png" "$IN/apose_back.png" "$1/$MAN-body.gen.film.glb" 2048 "$1/record.film.json" "$MAN" > "$1/bind.film.log"
  python3 "$HERE/bind_body.py" "$1/fit.json" "$1/prep.rough.npz" "$BASE/$MAN-body.rough.glb" "$IN/apose_front.png" "$IN/apose_back.png" "$1/$MAN-body.gen.rough.glb" 1024 "$1/record.rough.json" "$MAN" > "$1/bind.rough.log"
}
one "$OUT"; one "$OUT/again"
for t in film rough; do
  a=$(sha256sum < "$OUT/$MAN-body.gen.$t.glb" | cut -d' ' -f1); b=$(sha256sum < "$OUT/again/$MAN-body.gen.$t.glb" | cut -d' ' -f1)
  echo "$t: $(stat -c %s "$OUT/$MAN-body.gen.$t.glb") bytes  sha256 $a  second build $([ "$a" = "$b" ] && echo SAME || echo DIFFERENT:$b)"
done
