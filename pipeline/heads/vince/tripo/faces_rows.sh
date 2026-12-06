#!/bin/bash
# The faces' owner's own rows for Vince, read on a built pair (lead's B1277 (2): his reader, no line of it changed).
#   bash pipeline/heads/vince/tripo/faces_rows.sh <his branch's commit> <dir with vince-head.film.glb and vince-head.rough.glb> <scratch dir>
# Into the scratch dir (outside the repo) go his tests, src, config, tools, public/faces and pipeline's json and ts as they stand at that
# commit, and the pair as public/assets/men/vince-head.*.glb. His three test files that hold Vince's rows are run on copies in which
# "it.fails" reads "it", so that a row expected to fail prints what failed; nothing else in them is changed and no file of his is
# written to. Printed: every MEASURED line of Vince's, each of his tests' pass or fail, and each failure's first line.
set -euo pipefail
his="$1"; pair="$(cd "$2" && pwd)"; scratch="$3"; repo="$(git rev-parse --show-toplevel)"
if [ ! -f "$scratch/.at_$his" ]; then
  rm -rf "$scratch"; mkdir -p "$scratch/public/assets/men"
  git -C "$repo" archive "$his" tests src config tools package.json tsconfig.json vite.config.ts public/faces \
    $(git -C "$repo" ls-tree -r --name-only "$his" pipeline | grep -v '^pipeline/look/' | grep -E '\.(json|ts)$') | tar -x -C "$scratch"
  ln -s "$repo/node_modules" "$scratch/node_modules"; touch "$scratch/.at_$his"
fi
cp "$pair/vince-head.film.glb" "$pair/vince-head.rough.glb" "$scratch/public/assets/men/"
cd "$scratch"
for f in laugh-shapes smile-scowl laugh-squeeze; do sed 's/it\.fails/it/g' "tests/faces.$f.test.ts" > "tests/zzv.$f.test.ts"; done
npx vitest run tests/zzv.laugh-shapes.test.ts tests/zzv.smile-scowl.test.ts tests/zzv.laugh-squeeze.test.ts -t Vince 2>&1 | sed 's/\x1b\[[0-9;]*m//g' \
  | grep -E "MEASURED.*Vince|AssertionError|✓ Vince|× Vince" | sed 's/oldVertex[^|]*| //' || true
