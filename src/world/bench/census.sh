#!/usr/bin/env bash
# The frame's draws, by part: `src/world/bench/census.sh` (7 s).
# It puts a count into src/capture/gamescene.ts for one rough still of the first seat (census.patch), prints the
# count, and takes the count out again. Nothing of it is ever committed: the script stops if that file is not clean.
# The print is one line, CENSUS {...}: for every part under the scene's root, its shapes that are switched on
# (`meshes`), their draws (`draws`: a shape with several materials is several), its material objects (`materials`)
# and how many of its shapes use a material that another shape of the part uses too (`shared`).
# It counts shapes outside the camera's view as well, so the sum is a little over the page's own counter.
set -e
cd "$(dirname "$0")/../../.."
if [ -n "$(git status --short src/capture/gamescene.ts)" ]; then echo "census: src/capture/gamescene.ts is not clean; stop"; exit 1; fi
mkdir -p out/work/world/cost
git apply src/world/bench/census.patch
trap 'git checkout -q src/capture/gamescene.ts' EXIT
node tools/still.mjs --view room.v1 --preset hand.before-draw --format 1280x720 --tier rough --out out/work/world/cost/census.png > out/work/world/cost/census.log 2>&1 || { tail -12 out/work/world/cost/census.log; exit 1; }
grep -o "One sample: [^.]*\." out/work/world/cost/census.log
grep -o "CENSUS .*" out/work/world/cost/census.log
