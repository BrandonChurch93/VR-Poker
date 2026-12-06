#!/usr/bin/env bash
set -euo pipefail

# Deterministic builder for Phase 4 table unit (Pass 1: poker table structure & felt).
# Exports public/models/table/table.rough.glb and public/models/table/table.film.glb.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
BLENDER="${BLENDER:-$ROOT/.tools/blender/blender}"
SCRIPT="$ROOT/pipeline/blender/table/build_table.py"
LAYOUT="$ROOT/pipeline/blender/table/table.layout.json"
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

for SET in "${SETS[@]}"; do
  echo "==> Building table.${SET}.glb"
  "$BLENDER" -b --factory-startup --python "$SCRIPT" -- \
    --set "$SET" \
    --layout "$LAYOUT" \
    --out "$OUT_DIR/table.${SET}.glb" \
    --stats "$STATS_DIR/table.${SET}.stats.json"
done

ls -lh "$OUT_DIR"/table.*.glb
