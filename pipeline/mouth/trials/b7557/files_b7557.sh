#!/usr/bin/env bash
# files_b7557.sh (B7557 (4); WORDS_b7557.md pushed first; pushed before it runs; run ONCE). By file alone. Opens no head's file. Asks no port. Changes nothing. Starts nothing. Where a list is cut the count is printed first.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; W=/home/user/workspace/VR-Poker; export GIT_NO_LAZY_FETCH=1 GIT_OPTIONAL_LOCKS=0; g() { git -C $C "$@" 2>/dev/null; }; t0=$(date +%s)
rng() { echo "-- $1 lines $2 to $3 (the file: $(g show $P:$1 | wc -l) lines)"; g show $P:$1 | awk -v a=$2 -v b=$3 'NR>=a && NR<=b {print NR": "$0}' | cut -c1-240; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== A. three's own shadow pass: $C/node_modules/three/src/renderers/webgl/WebGLShadowMap.js ($(wc -l < $C/node_modules/three/src/renderers/webgl/WebGLShadowMap.js) lines; three $(grep -m1 '"version"' $C/node_modules/three/package.json | tr -d ' ,'))"
grep -n -E 'frustumCulled|castShadow|layers\.test|intersectsObject|setFromProjectionMatrix|onBeforeShadow|function renderObject|autoUpdate|needsUpdate' $C/node_modules/three/src/renderers/webgl/WebGLShadowMap.js | cut -c1-220
echo "==== B. src on the pair: lines that hold frustumCulled: $(g grep -n 'frustumCulled' $P -- src | wc -l); in src/faces, src/scenes/sal, vince, donnie, men, src/join*, src/world:"
g grep -n 'frustumCulled' $P -- src/faces src/scenes/sal src/scenes/vince src/scenes/donnie src/scenes/men src/world 'src/join*' | cut -c42- | cut -c1-230 | awk 'NR<=70'
echo "-- lines in src/faces that hold SkinnedMesh, bind( or skeleton: $(g grep -n -E 'SkinnedMesh|\.bind\(|skeleton' $P -- src/faces | wc -l)"; g grep -n -E 'isSkinnedMesh|new THREE\.SkinnedMesh|\.bind\(' $P -- src/faces | cut -c42- | cut -c1-220 | awk 'NR<=24'
echo "-- lines in src that set a layer on a mesh or a light: $(g grep -n -E '\.layers\.(set|enable|disable|mask)' $P -- src | wc -l)"; g grep -n -E '\.layers\.(set|enable|disable|mask)' $P -- src | cut -c42- | cut -c1-200 | awk 'NR<=16'
rng src/scenes/vince/built/load.ts 46 68
rng src/scenes/sal/built/load.ts 56 60
echo "-- the lamp's map's own bounds: src/world/lights.ts lines that set the lamp's shadow camera, angle or reach: "; g show $P:src/world/lights.ts | grep -n -E 'lamp\.(angle|distance|penumbra|shadow\.(camera|bias|normalBias|focus|radius))|liveLampCone' | cut -c1-220 | awk 'NR<=20'
echo "==== C. the five tests"
rng tests/table.wholehand.browser.test.ts 1 60
rng tests/table.wholehand.browser.test.ts 61 114
rng tests/shop.flaredraws.browser.test.ts 1 40
rng tests/shop.flaredraws.browser.test.ts 41 98
rng tests/room.audio-and-perf.test.ts 486 516
rng tests/room.audio-and-perf.test.ts 560 578
echo "-- tests/room.audio-and-perf.test.ts: how it counts"; g show $P:tests/room.audio-and-perf.test.ts | grep -n -E 'drawCalls|const snapshot|function snapshot|info\.render|collectMeshes' | cut -c1-220 | awk 'NR<=24'
rng tests/table.pack.top-maps.test.ts 1 40
rng tests/table.pack.top-maps.test.ts 41 110
rng tests/table.pack.top-maps.test.ts 111 155
rng tests/table.far.test.ts 60 128
rng tests/table.far.browser.test.ts 1 40
echo "==== D. the line fatal: not a git repository"
echo "-- /tmp/b7419: names $(ls -a /tmp/b7419 | grep -v -E '^\.\.?$' | wc -l): $(ls -a /tmp/b7419 | grep -v -E '^\.\.?$' | tr '\n' ' '); a .git there: $([ -e /tmp/b7419/.git ] && echo yes || echo no); in /tmp: $([ -e /tmp/.git ] && echo yes || echo no)"
echo "-- git words in the pair's vite.config.ts, tools/lib, package.json:"; g grep -n -E "git[ \"'](rev-parse|describe|log|show|status|ls-files)|['\"\`]git['\"\`]|git rev|git describe|git log" $P -- vite.config.ts tools/lib package.json | cut -c42- | cut -c1-240 | awk 'NR<=30'
echo "-- tools/lib/page.mjs: lines that start a process or name a folder for it:"; g show $P:tools/lib/page.mjs | grep -n -E 'spawn|exec|cwd|ROOT|import ' | cut -c1-230 | awk 'NR<=40'
echo "-- the line in my pushed logs:"; for d in b7419 b7493 b7505 b7511 b7520 b7529 b7543 b7552; do echo "   $d: $(grep -l 'not a git repository' $W/pipeline/mouth/trials/$d/out/* 2>/dev/null | wc -l) files, $(cat $W/pipeline/mouth/trials/$d/out/* 2>/dev/null | grep -c 'not a git repository') lines"; done
echo "-- round it in b7552/out/stage_draw.out:"; grep -n -B3 -A2 'not a git repository' $W/pipeline/mouth/trials/b7552/out/stage_draw.out | cut -c1-200
echo "-- where the chain stands when it starts the drawer:"; grep -n -o -E 'draw\) cd \$C|timeout -k 15 112 node \$D --pagelib \$K/tools/lib/page.mjs' $W/pipeline/mouth/trials/b7552/chain_b7552.sh
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
