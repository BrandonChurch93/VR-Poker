#!/usr/bin/env bash
# The stills of one tree for the three heads' sheet (M90): the film head on the film tier, the rough head on the
# rough tier, the lamp on, the bench's close camera on each man's place, with what each pass drew.
#   bash pipeline/look/bench/m90/shoot.sh TREE HEADS OUT
#   TREE   the root of the tree to draw (this clone, or a scratch tree of main with this branch's
#          src/world/bench/men.mjs, trial.mjs and trial.d.mts copied in: scripts only, never pushed)
#   HEADS  a folder that holds sal-head.film.glb and sal-head.rough.glb
#   OUT    where the stills go: OUT/film and OUT/rough
# CLEAR=0 keeps the stand-in's things that stand in front of a face (men.mjs --clear-face).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
tree="$(cd "$1" && pwd)"; heads="$(cd "$2" && pwd)"; mkdir -p "$3"; out="$(cd "$3" && pwd)"
cd "$tree"
for tier in film rough; do
  node src/world/bench/men.mjs --head "$heads/sal-head.$tier.glb" --trials "$here/../m46/built.json" --lamp 1 --views close --tier "$tier" --passes 1 --clear-face "${CLEAR:-1}" --out "$out/$tier"
done
