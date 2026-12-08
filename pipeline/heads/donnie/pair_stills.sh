#!/usr/bin/env bash
# The four faces of the commit that is checked out, rendered once for before-and-after pairs.
#   bash pipeline/heads/donnie/pair_stills.sh            -> out/work/donnie_head/pair_<commit>/ (prints the folder)
# Refuses to run on a tree with changes. One render process, the proofs' own light and camera, 24 samples.
# compose_pair.py then puts two such folders and the sheet's panel side by side.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then echo "tree has changes: commit first" >&2; exit 1; fi
S=$(git rev-parse --short=8 HEAD)
W=out/work/donnie_head/pair_$S
mkdir -p "$W"
VIEWS="${1:-preset_open_laugh,preset_scowl,preset_side_eye,preset_neutral}"
.tools/blender/blender --background --python pipeline/heads/donnie/render_proofs.py -- --head public/assets/men/donnie-head.film --out "$W" --views "$VIEWS" --threads 4 --samples 24 > "$W/render.log" 2>&1
test -z "$(git status --porcelain --untracked-files=no)" || { echo "tree changed while rendering" >&2; exit 1; }
echo "$W"
