#!/usr/bin/env bash
# The room from nothing: Blender (if it is not there), the layout file from src/scenes/room/layout.ts, then for each
# set the shapes and the light map of three groups, written to public/models/room/.
#   bash pipeline/blender/room/make_room.sh            both sets
#   bash pipeline/blender/room/make_room.sh rough      one set
# MEASURED on 4 cores without a graphics card (Dec 2, 2026): about 8 minutes a set (README.md, The light map);
# Blender's install about 1 minute the first time; npm ci is expected to have been run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
[ -x .tools/blender/blender ] || bash pipeline/blender/install.sh
ROOM_WRITE_LAYOUT=1 npx vitest run tests/room.pipeline.test.ts
sets=("$@")
[ ${#sets[@]} -gt 0 ] || sets=(rough film)
for set in "${sets[@]}"; do
  time .tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
    pipeline/blender/room/room.layout.json "public/models/room/room.$set.glb" --set "$set" \
    --light "public/models/room/room.$set.light.png"
done
rm -rf pipeline/blender/room/__pycache__
npx vitest run tests/room
