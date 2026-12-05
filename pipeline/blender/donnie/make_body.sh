#!/usr/bin/env bash
# Build Donnie's body, clothing, skeleton, actions, and clean clay stand-in head.
#
#   bash pipeline/blender/donnie/make_body.sh quick     export film + rough GLBs, winding check, determinism check
#   bash pipeline/blender/donnie/make_body.sh all       also render standing/seated Cycles stills + action contact sheet
set -euo pipefail
cd "$(dirname "$0")/../../.."
BL=.tools/blender/blender
HERE=pipeline/blender/donnie
OUT=out/work/donnie
MODE="${1:-quick}"

mkdir -p "$OUT"

run() {
  "$BL" --background --factory-startup --python-exit-code 1 --python "$HERE/build_body.py" -- \
    config/showcase.json "$HERE/body.json" "$OUT" "$@" 2>&1 \
    | grep -E "RECORD|Error|Traceback|  File" || true
  return "${PIPESTATUS[0]}"
}

run --pose=seated --level=film --export --actions="$HERE/actions.json"
first_sha="$(sha256sum "$OUT/donnie-body.film.glb" | cut -d' ' -f1)"

run --pose=seated --level=rough --export --actions="$HERE/actions.json"

# Determinism check: rebuild film and compare SHA-256
run --pose=seated --level=film --export --actions="$HERE/actions.json" > /dev/null
second_sha="$(sha256sum "$OUT/donnie-body.film.glb" | cut -d' ' -f1)"
printf '{"first":"%s","second":"%s","equal":%s}\n' \
  "$first_sha" "$second_sha" "$([ "$first_sha" = "$second_sha" ] && echo true || echo false)" \
  > "$OUT/same.json"
cat "$OUT/same.json"
if [ "$first_sha" != "$second_sha" ]; then
  echo "ERROR: non-deterministic film GLB export!" >&2
  exit 1
fi

python3 "$HERE/check_body_winding.py" "$OUT/donnie-body.film.glb" "$OUT/donnie-body.rough.glb"

# The rough tier's share of the frame (the lead's rulings B373, B412, B419): the parts Blender wrote are packed
# into two meshes and a shadow set (pipeline/blender/rough_pack.mjs, by the plan beside body.json). The parts
# file is kept beside it; public/assets/men/donnie-body.rough.glb is a copy of the packed one. The film file is
# not read and not written by the pack.
mv "$OUT/donnie-body.rough.glb" "$OUT/donnie-body.rough.parts.glb"
node pipeline/blender/rough_pack.mjs "$HERE/rough_pack.json" "$OUT/donnie-body.rough.parts.glb" "$OUT/donnie-body.rough.glb" --record "$OUT/rough_pack.record.json"

if [ "$MODE" = "all" ]; then
  run --pose=standing --level=film --stills --samples=20
  run --pose=seated --level=film --actions="$HERE/actions.json" --stills --action-sheet --samples=16
fi

ls -lh "$OUT"/donnie-body.*.glb
