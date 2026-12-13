#!/usr/bin/env bash
# files_b7564.sh (B7564 (7); WORDS_b7564.md pushed first; pushed before it runs; run ONCE). By file alone. Opens no head's file. Asks no port. Changes nothing. Starts nothing. Where a list is cut the count is printed first.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; W=/home/user/workspace/VR-Poker; N=$C/node_modules/three; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; g() { git -C $C "$@" 2>/dev/null; }; t0=$(date +%s)
rng() { echo "-- $1 lines $2 to $3 (the file: $(g show $P:$1 | wc -l) lines)"; g show $P:$1 | awk -v a=$2 -v b=$3 'NR>=a && NR<=b {print NR": "$0}' | cut -c1-240; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== (i) src/scenes/sal/built/man.ts"
rng src/scenes/sal/built/man.ts 395 445
echo "-- lines of it that hold traverse, getObjectByName, morph, isSkinnedMesh or frustumCulled: $(g show $P:src/scenes/sal/built/man.ts | grep -c -E 'traverse|getObjectByName|morph|isSkinnedMesh|frustumCulled')"; g show $P:src/scenes/sal/built/man.ts | grep -n -E 'traverse|getObjectByName|morph|isSkinnedMesh|frustumCulled' | cut -c1-220 | awk 'NR<=40'
echo "==== (ii) the lamp's bounds"
rng src/world/lights.ts 895 925
echo "-- lights.ts lines that hold SpotLight, lamp.angle, lamp.distance, lamp.penumbra or mapSize: $(g show $P:src/world/lights.ts | grep -c -E 'SpotLight|lamp\.angle|lamp\.distance|lamp\.penumbra|mapSize')"; g show $P:src/world/lights.ts | grep -n -E 'SpotLight|lamp\.angle|lamp\.distance|lamp\.penumbra|mapSize' | cut -c1-220 | awk 'NR<=30'
D=$(g grep -n -E 'export (const|function) liveLampCone' $P -- src | awk 'NR==1' | cut -c42-); F=${D%%:*}; L=${D#*:}; L=${L%%:*}
echo "-- liveLampCone is written at: $D"
if [ -n "$F" ]; then rng $F $(( L > 12 ? L - 12 : 1 )) $(( L + 45 )); fi
echo "-- config/showcase.json lines that hold the lamp's reach, cone, focus, bias, radius or map: $(g show $P:config/showcase.json | grep -c -E '"(reachM|shadowBias|shadowNormalBias|shadowRadius|shadowFocus|shadowMapPx|shadowMap|coneDeg|angleDeg|penumbra|coneAngleDeg|halfAngleDeg)"')"; g show $P:config/showcase.json | grep -n -E '"(reachM|shadowBias|shadowNormalBias|shadowRadius|shadowFocus|shadowMapPx|shadowMap|coneDeg|angleDeg|penumbra|coneAngleDeg|halfAngleDeg)"' | cut -c1-200 | awk 'NR<=30'
echo "-- three's own: $N/src/lights/SpotLightShadow.js ($(wc -l < $N/src/lights/SpotLightShadow.js) lines)"; awk '{print NR": "$0}' $N/src/lights/SpotLightShadow.js | grep -v -E '^[0-9]+: *(/\*\*|\*|\*/|//)' | grep -v -E '^[0-9]+: *$' | cut -c1-200 | awk 'NR<=70'
echo "==== (iii) tests/table.far.browser.test.ts"
rng tests/table.far.browser.test.ts 41 256
echo "==== (iv) tests/table.pack.top-maps.test.ts"
rng tests/table.pack.top-maps.test.ts 154 170
echo "==== (v) stats()"
echo "-- lines under src/capture that hold stats, info.render, info.autoReset or info.reset: $(g grep -n -E 'stats\(|stats:|info\.render|info\.autoReset|info\.reset' $P -- src/capture | wc -l)"; g grep -n -E 'stats\(|stats:|info\.render|info\.autoReset|info\.reset' $P -- src/capture | cut -c42- | cut -c1-230 | awk 'NR<=40'
rng src/capture/api.ts 970 1002
echo "-- three's own: $N/src/renderers/WebGLRenderer.js ($(wc -l < $N/src/renderers/WebGLRenderer.js) lines): lines that hold info.reset, autoReset, shadowMap.render, info.update or this.render ="; grep -n -E 'info\.reset|autoReset|shadowMap\.render|info\.update|this\.render = ' $N/src/renderers/WebGLRenderer.js | cut -c1-200 | awk 'NR<=30'
echo "-- three's own: $N/src/renderers/webgl/WebGLInfo.js ($(wc -l < $N/src/renderers/webgl/WebGLInfo.js) lines)"; awk '{print NR": "$0}' $N/src/renderers/webgl/WebGLInfo.js | grep -v -E '^[0-9]+: *$' | cut -c1-160 | awk 'NR<=90'
echo "-- three's own shadow pass, where it draws: WebGLShadowMap.js lines that hold renderBufferDirect or the walk of the lights:"; grep -n -E 'renderBufferDirect|for \( let i = 0, il = lights\.length|renderObject\( scene' $N/src/renderers/webgl/WebGLShadowMap.js | cut -c1-200
echo "==== (vi) my own drawer: lines of b7552/ddraw_b7552.mjs that hold frustumCulled: $(grep -c 'frustumCulled' $W/pipeline/mouth/trials/b7552/ddraw_b7552.mjs)"; grep -n 'frustumCulled' $W/pipeline/mouth/trials/b7552/ddraw_b7552.mjs | cut -c1-260
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
