#!/usr/bin/env bash
set -euo pipefail

# Deterministic builder for Phase 4 table unit (Pass 2: loose props).
# Exports public/models/table/table_props.rough.glb and public/models/table/table_props.film.glb.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
BLENDER="${BLENDER:-$ROOT/.tools/blender/blender}"
SCRIPT="$ROOT/pipeline/blender/table/build_props.py"
LAYOUT="$ROOT/pipeline/blender/table/props.layout.json"
OUT_DIR="$ROOT/public/models/table"
STATS_DIR="$ROOT/pipeline/blender/table"

if [[ ! -x "$BLENDER" ]]; then
  echo "Blender not found at $BLENDER. Run: bash pipeline/blender/install.sh" >&2
  exit 1
fi

SETS=("rough" "film")
if [[ $# -gt 0 ]]; then
  SETS=("$@")
fi

mkdir -p "$OUT_DIR"

PRINT_SCRIPT="$ROOT/pipeline/blender/table/make_print_textures.py"
PRINT_TMP="${TMPDIR:-/tmp}/vr_poker_print_tex"

for SET in "${SETS[@]}"; do
  echo "==> Generating print textures (${SET})"
  python3 "$PRINT_SCRIPT" --out "$PRINT_TMP" --set "$SET"
  echo "==> Building table_props.${SET}.glb"
  "$BLENDER" -b --factory-startup --python "$SCRIPT" -- \
    --set "$SET" \
    --layout "$LAYOUT" \
    --print-tex "$PRINT_TMP" \
    --out "$OUT_DIR/table_props.${SET}.glb" \
    --stats "$STATS_DIR/table_props.${SET}.stats.json"
done

ls -lh "$OUT_DIR"/table_props.*.glb
