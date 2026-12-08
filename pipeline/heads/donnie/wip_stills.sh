#!/usr/bin/env bash
# Two quick stills of the head as it is in the commit that is checked out: front beside F3, side beside P3.
#   bash pipeline/heads/donnie/wip_stills.sh pipeline/look/bench/donnie_head_pass2/wip [/tmp/ref]
# Refuses to run on a tree with changes. Few samples, one render process. The file names carry the commit.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
OUT="$1"; SHEETS="${2:-/tmp/ref}"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then echo "tree has changes: commit first" >&2; exit 1; fi
S=$(git rev-parse --short=8 HEAD)
W=out/work/donnie_head/wip_$S
mkdir -p "$W" "$OUT"
.tools/blender/blender --background --python pipeline/heads/donnie/render_proofs.py -- --head public/assets/men/donnie-head.film --out "$W" --views front,side --threads 4 --samples 12 > "$W/render.log" 2>&1
python3 pipeline/heads/donnie/compose_proofs.py --renders "$W" --sheets "$SHEETS" --out "$OUT" --only front_vs_F3,side_vs_P3 --tag "__$S"
test -z "$(git status --porcelain --untracked-files=no)" || { echo "tree changed while rendering" >&2; exit 1; }
