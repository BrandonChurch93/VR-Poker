#!/usr/bin/env bash
# find_b7543.sh (B7543 (4); WORDS_b7543.md pushed first; pushed before it runs; run ONCE). By file alone. Opens no head's file. Changes nothing. Starts nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; W=/home/user/workspace/VR-Poker; TR=$W/pipeline/mouth/trials; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB, memory $(free -m | awk '/^Mem:/{print $7}') MB"
echo "==== A. my drawer fdraw_b7529.mjs: how a still is drawn"; grep -n -E 'const still =|const pngOf|vrPoker\.[a-zA-Z]+\(' $TR/b7529/fdraw_b7529.mjs | cut -c1-520 | awk 'NR<=14'
echo "==== B. src on the pair: the renderer's own counts"; g grep -n -E 'info\.(reset|autoReset|render|memory|programs)' $P -- src | cut -c42- | cut -c1-210 | awk 'NR<=30'
echo "==== C. three.js $(grep -m1 '"version"' $C/node_modules/three/package.json): WebGLInfo.js"; awk '{print NR": "$0}' $C/node_modules/three/src/renderers/webgl/WebGLInfo.js | grep -v -E '^[0-9]+: *$' | cut -c1-150 | awk 'NR<=70'
echo "==== D. three.js WebGLRenderer.js: where the counts are reset and the shadow pass is asked"; grep -n -E 'info\.autoReset|info\.reset|info\.render\.frame|shadowMap\.render|this\.shadowMap =|const shadowMap =|shadowMap = new' $C/node_modules/three/src/renderers/WebGLRenderer.js | cut -c1-200 | awk 'NR<=20'
echo "==== E. the house's own counter"; f=$(g ls-tree -r --name-only $P | grep -E 'drawlines\.mjs$' | awk 'NR<=1'); echo "the file: [$f]"; [ -n "$f" ] && g show $P:$f | grep -n -E 'info\.|drawCalls|triangles|autoReset|calls' | cut -c1-230 | awk 'NR<=24'
echo "==== F. src/capture/api.ts: draw calls in the page's own info"; g show $P:src/capture/api.ts | grep -n -E 'drawCalls|triangles|renderer\.info|autoReset' | cut -c1-230 | awk 'NR<=20'
