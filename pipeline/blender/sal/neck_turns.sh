#!/bin/bash
# A measure, no build: the head turned live at the home pose, by 2 degrees, and at each turn how many points of the
# shirt, tie, waistcoat and jacket stand inside the head (`inhead`) and what the player's eye and the front meet
# there (`seen`): the words of neck_gap.py, which is run once for each turn, three runs side by side.
#
#   bash pipeline/blender/sal/neck_turns.sh [<folder with sal-body.film.glb and record.seated.film.json>] [<out folder>]
#
# Defaults: out/work/sal and out/work/neck/turns. 46 turns: yaw 0 to 60 to his left, 2 to 60 to his right, chin down
# 2 to 31, chin up 2 to 20. MEASURED Dec 2, 2026: 58 s on 4 cores. Then it prints the table (neck_turns_sum.py).
# It judges nothing.
set -uo pipefail
cd "$(dirname "$0")/../../.."
D="${1:-out/work/sal}"; O="${2:-out/work/neck/turns}"; mkdir -p "$O"
one() { .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/neck_gap.py -- "$D/sal-body.film.glb" out/work/look/ict_facekit/sal-head.film.glb "$O/$1.json" sal.action.lean-back.1:0 "record=$D/record.seated.film.json" inner inhead seen "turn=$2" > /dev/null 2>&1; }
( for y in 0 2 4 6 8 10 12 14 16 18 20 24 28 32 40 60; do one "yaw$y" "$y,0"; done ) &
( for y in 2 4 6 8 10 12 14 16 20 32 60; do one "yawm$y" "-$y,0"; done; for u in 2 4 6 8 12 16 16.5 20; do one "up$u" "0,-$u"; done ) &
( for d in 2 4 6 8 10 12 16 20 24 28 31; do one "down$d" "0,$d"; done ) &
wait
python3 pipeline/blender/sal/neck_turns_sum.py "$O"
