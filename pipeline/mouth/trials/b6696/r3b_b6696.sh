#!/usr/bin/env bash
# r3b_b6696.sh (B6696 (3), R3, the second reader), by file, read-only: git grep and git show on the tip in the scratch clone. Written after r3_b6696.py's
# print was read: that print named three files that touch the vertex stage and may reach the head (src/faces/strand-tile.ts by src/faces/head.ts,
# src/world/lights.ts, src/core/instances.ts). This reads their own lines. The forecast (r3) stands as first pushed.
export GIT_NO_LAZY_FETCH=1; C=/dev/shm/c79; T=0743e0b4; g() { git -C $C "$@"; }
echo "== src/faces/strand-tile.ts whole but its long data lines (cut at 230)"; g show $T:src/faces/strand-tile.ts | cut -c1-230
echo "== src/faces/head.ts: lines that name a material, a program, the strand tile, a depth switch, a side, a render order"
g show $T:src/faces/head.ts | grep -n -E "applyStrandTile|onBeforeCompile|customProgramCacheKey|material|depthTest|depthWrite|side|renderOrder|alphaTest|transparent|morphTargets|frustumCulled" | cut -c1-230 | head -60
echo "== lines in src but src/scenes where 'transformed' or 'mvPosition' or 'gl_Position' is written (a set, add, take or times)"
g grep -n -E "(transformed|mvPosition|gl_Position)(\.[xyzw]+)?[[:space:]]*(\+|-|\*|/)?=[^=]" $T -- src | grep -v "^$T:src/scenes/" | cut -c1-260
echo "== who calls the instances' patch (forInstances, INSTANCES_ROW, normalRows), all of src"
g grep -n -E "forInstances|INSTANCES_ROW|normalRows" $T -- src | cut -c1-230 | head -50
echo "== src/core/instances.ts lines 20 to 60"; g show $T:src/core/instances.ts | sed -n 20,60p | cut -c1-260
echo "== src/world/lights.ts lines 1335 to 1392 (the head's patch)"; g show $T:src/world/lights.ts | sed -n 1335,1392p | cut -c1-330
