#!/bin/bash
# Build Vince's body (film + rough GLBs), verify bit-exact determinism and winding/watertightness,
# and optionally render Cycles stills + action strips.
#
#   bash pipeline/blender/vince/make_body.sh quick   # film + rough GLBs, winding check, determinism check
#   bash pipeline/blender/vince/make_body.sh all     # also standing + seated Cycles stills & action strips
set -euo pipefail
cd "$(dirname "$0")/../../.."
BL=.tools/blender/blender
HERE=pipeline/blender/vince
OUT="${2:-out/work/vince}"
MODE="${1:-quick}"

run() {
  "$BL" --background --factory-startup --python "$HERE/build_body.py" -- \
    config/showcase.json "$HERE/body.json" "$OUT" "$@" 2>&1 | grep -E "RECORD|Error|Traceback|  File" || true
}

mkdir -p "$OUT"

run --pose=seated --level=film --export --actions="$HERE/actions.json"
run --pose=seated --level=rough --export --actions="$HERE/actions.json"

python3 "$HERE/check_body_winding.py" "$OUT/vince-body.film.glb" "$OUT/vince-body.rough.glb"

# The rough tier's share of the frame (the lead's rulings B373, B412, B419): the parts Blender wrote are packed
# into two meshes and a shadow set (pipeline/blender/rough_pack.mjs, by the plan beside body.json). The parts
# file is kept beside it; public/assets/men/vince-body.rough.glb is a copy of the packed one. The film file is
# not read and not written by the pack.
mv "$OUT/vince-body.rough.glb" "$OUT/vince-body.rough.parts.glb"
node pipeline/blender/rough_pack.mjs "$HERE/rough_pack.json" "$OUT/vince-body.rough.parts.glb" "$OUT/vince-body.rough.glb" --record "$OUT/rough_pack.record.json"

# Determinism check: rebuild film GLB and compare SHA-256
first=$(sha256sum "$OUT/vince-body.film.glb" | cut -d' ' -f1)
run --pose=seated --level=film --export --actions="$HERE/actions.json" > /dev/null
second=$(sha256sum "$OUT/vince-body.film.glb" | cut -d' ' -f1)
echo "{\"first\": \"$first\", \"second\": \"$second\", \"match\": $([ "$first" = "$second" ] && echo true || echo false)}" > "$OUT/same.json"
cat "$OUT/same.json"
if [ "$first" != "$second" ]; then
  echo "FAIL: non-deterministic film GLB!" >&2
  exit 1
fi

if [ "$MODE" = "all" ]; then
  run --pose=standing --level=film --stills --samples=24
  run --pose=seated --level=film --stills --strips --samples=24 --actions="$HERE/actions.json"
fi

ls -lh "$OUT"/vince-body.*.glb
