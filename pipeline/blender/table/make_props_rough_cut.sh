#!/usr/bin/env bash
set -euo pipefail

# The rough props file as it is committed, in one command (the lead's B4574 (b), Dec 8, 2026):
#   bash pipeline/blender/table/make_props_rough_cut.sh            makes it in a work folder and says its sha256
#   bash pipeline/blender/table/make_props_rough_cut.sh --write    and copies it to public/models/table/table_props.rough.glb
# The steps: the print pictures (make_print_textures.py), the Blender build (build_props.py, --set rough), then
# the pictures cut small by far_pictures.py with the two lines of README.md (B967 (3): the ashtray's three at
# half size; B1685 (3): the keys' three and the glass's roughness picture at a quarter).
# MEASURED Dec 8, 2026 with Blender 5.3.0: 2,469,392 -> 2,389,724 -> 2,355,900 bytes, the same bytes each time.
# The stats file in the tree is not written here (the build's own goes to the work folder).
# The film file is not made here: its making has no one form (the bottle-opener's and the lighter's picture
# corners and indices differ from run to run), so the committed film file is a laying-in.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
BLENDER="${BLENDER:-$ROOT/.tools/blender/blender}"
WORK="${TMPDIR:-/tmp}/vr_poker_props_rough_cut"
FAR="$ROOT/pipeline/look/bench/table_pack/far_pictures.py"

if [[ ! -x "$BLENDER" ]]; then
  echo "Blender not found at $BLENDER. Run: bash pipeline/blender/install.sh" >&2
  exit 1
fi

mkdir -p "$WORK/tex"
python3 "$ROOT/pipeline/blender/table/make_print_textures.py" --out "$WORK/tex" --set rough > "$WORK/tex.log"
"$BLENDER" -b --factory-startup --python "$ROOT/pipeline/blender/table/build_props.py" -- \
  --set rough \
  --layout "$ROOT/pipeline/blender/table/props.layout.json" \
  --print-tex "$WORK/tex" \
  --out "$WORK/built.glb" \
  --stats "$WORK/built.stats.json" > "$WORK/build.log" 2>&1
python3 "$FAR" "$WORK/built.glb" "$WORK/half.glb" --half "prop.ashtray.mat" > "$WORK/half.json"
python3 "$FAR" "$WORK/half.glb" "$WORK/table_props.rough.glb" --half "prop.keys.mat@4;prop.glass.mat:mr@4" > "$WORK/cut.json"

for f in built.glb half.glb table_props.rough.glb; do
  echo "$(stat -c %s "$WORK/$f") bytes  $(sha256sum "$WORK/$f" | cut -d' ' -f1)  $f"
done
echo "committed: $(stat -c %s "$ROOT/public/models/table/table_props.rough.glb") bytes  $(sha256sum "$ROOT/public/models/table/table_props.rough.glb" | cut -d' ' -f1)"
if [[ "${1:-}" == "--write" ]]; then
  cp "$WORK/table_props.rough.glb" "$ROOT/public/models/table/table_props.rough.glb"
  echo "written to public/models/table/table_props.rough.glb"
fi
