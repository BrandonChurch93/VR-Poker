#!/usr/bin/env bash
# Deterministic build of player hands (left + wristwatch, right) in film & rough tiers.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
BLENDER="$ROOT/.tools/blender/blender"

if [[ ! -x "$BLENDER" ]]; then
  echo "Blender not found at $BLENDER. Run pipeline/blender/install.sh first." >&2
  exit 1
fi

LEVELS="${1:-both}"
if [[ "$LEVELS" == "both" ]]; then
  "$BLENDER" --background --factory-startup --python "$HERE/build_hands.py" -- --level=film --side=both --out=public/models/hands
  "$BLENDER" --background --factory-startup --python "$HERE/build_hands.py" -- --level=rough --side=both --out=public/models/hands
else
  "$BLENDER" --background --factory-startup --python "$HERE/build_hands.py" -- --level="$LEVELS" --side=both --out=public/models/hands
fi
