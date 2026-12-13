#!/usr/bin/env bash
# files2_b7538.sh (B7538 (5)(i); a THIRD reader where the words named two: a fault, said; pushed before it runs; run ONCE). The first print showed the names (topShadowCfg, holdTopMaps,
# the top maps' hook, look.json 53, showcase.json 1349) but not their lines. By file alone. Opens no head's file. Changes nothing. Starts nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== A. lights.ts 919 to 947"; g show $P:src/world/lights.ts | awk 'NR>=919 && NR<=947 {print NR": "$0}' | cut -c1-250
echo "==== B. lights.ts 985 to 1030"; g show $P:src/world/lights.ts | awk 'NR>=985 && NR<=1030 {print NR": "$0}' | cut -c1-250
echo "==== C. lights.ts: holdTopMaps and the hook, by name"; g show $P:src/world/lights.ts | grep -n -E 'holdTopMaps|topMapHook|topMapSeat|onBeforeShadow|onAfterShadow' | cut -c1-230
echo "==== D. config/look.json 50 to 63"; g show $P:config/look.json | awk 'NR>=50 && NR<=63 {print NR": "$0}' | cut -c1-900
echo "==== E. config/showcase.json 1347 to 1382"; g show $P:config/showcase.json | awk 'NR>=1347 && NR<=1382 {print NR": "$0}' | cut -c1-1100
echo "==== F. three.js: how the loop is unrolled, and the letters of one more turn of the spot lights' loop of shadowmap_vertex"
grep -n -E 'unrollLoopPattern|UNROLLED_LOOP_INDEX|function loopReplacer' $C/node_modules/three/src/renderers/webgl/WebGLProgram.js | cut -c1-230
python3 - $C/node_modules/three/src/renderers/shaders/ShaderChunk/shadowmap_vertex.glsl.js <<'PY'
import re, sys
s = open(sys.argv[1]).read()
m = list(re.finditer(r'#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\w+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end', s))
print(f"loops in the chunk: {len(m)}: {[x.group(2) for x in m]}")
for x in m:
    if x.group(2) != 'NUM_SPOT_LIGHT_COORDS': continue
    for i in (0, 1, 3, 9, 10):
        t = re.sub(r'\[\s*i\s*\]', f'[ {i} ]', x.group(3)).replace('UNROLLED_LOOP_INDEX', str(i)); print(f"the spot loop's turn {i}: {len(t)} letters as the file has it")
    t = re.sub(r'\[\s*i\s*\]', '[ 1 ]', x.group(3)).replace('UNROLLED_LOOP_INDEX', '1'); print(f"turn 1 with NUM_SPOT_LIGHT_SHADOWS written as one digit: {len(t.replace('NUM_SPOT_LIGHT_SHADOWS', '4'))} letters; lines {len(t.splitlines())}; lines not blank {len([l for l in t.splitlines() if l.strip()])}")
PY
grep -n -E 'NUM_SPOT_LIGHT_SHADOWS|NUM_SPOT_LIGHT_COORDS|numSpotLightShadows' $C/node_modules/three/src/renderers/webgl/WebGLProgram.js | cut -c1-200 | awk 'NR<=12'
echo "==== G. three.js: when a light's map is drawn (WebGLShadowMap.js)"; grep -n -E 'autoUpdate|needsUpdate|castShadow|intersectsObject|frustum' $C/node_modules/three/src/renderers/webgl/WebGLShadowMap.js | cut -c1-200 | awk 'NR<=24'
echo "==== H. src: samples a frame by tier"; g show $P:src/capture/api.ts | awk 'NR>=360 && NR<=370 {print NR": "$0}' | cut -c1-240
