#!/usr/bin/env bash
# What the page lays on Vince's head at the two stills the rows are read on, and where it holds his toothpick (lead's B3637:
# a trial is measured on the base the join draws). A read of the page's own scene; no picture.
#   bash pipeline/heads/vince/tripo/page_weights.sh <scratch worktree of the game> <folder with the pair> <out json>
# page_weights.mjs is copied into the scratch worktree's pipeline/mouth and taken out again. Two processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; PAIR="$(readlink -f "${2:?the pair}")"; OUT="${3:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${PAGE_WEIGHTS_WORK:-/dev/shm/vh/pw/${NOW:0:8}}"; rm -rf "$WORK"; mkdir -p "$WORK"
T=pipeline/heads/vince/tripo; cp $T/page_weights.mjs "$GAME/pipeline/mouth/page_weights.mjs"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
run() { (cd "$GAME" && node pipeline/mouth/page_weights.mjs --mode $1 --tier $2 --head "$PAIR/vince-head.$2.glb" --out "$WORK/$1.$2.json" > "$WORK/$1.$2.log" 2>&1); }
run laugh film & run laugh rough & wait
run far film & run far rough & wait
rm -f "$GAME/pipeline/mouth/page_weights.mjs"
for f in laugh.film laugh.rough far.film far.rough; do [ -s "$WORK/$f.json" ] || { echo "the page gave no read for $f"; tail -5 "$WORK/$f.log"; exit 2; }; done
python3 -B $T/pick_as_drawn.py "$WORK" "$PAIR" "$OUT" "$NOW" "$CH" "$GAMEC" "$GAME"
