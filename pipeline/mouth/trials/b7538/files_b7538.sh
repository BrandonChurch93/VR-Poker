#!/usr/bin/env bash
# files_b7538.sh (B7538 (5)(i), (ii); WORDS_b7538.md pushed first; pushed before it runs; run ONCE). By file alone. Opens no head's file (sizes by tree and stat alone). Changes nothing. Starts nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; W=/home/user/workspace/VR-Poker; TR=$W/pipeline/mouth/trials; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }; t0=$(date +%s)
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB"
echo "==== A. src/world/lights.ts on the pair: lines on shadows ($(g show $P:src/world/lights.ts | wc -l) lines)"
g show $P:src/world/lights.ts | grep -n -E 'mapSize|autoUpdate|needsUpdate|shadow\.(bias|normalBias|radius|camera|map)|castShadow|topShadowCfg|menCast|shadowMap' | cut -c1-230 | awk 'NR<=60'
echo "==== B. lights.ts 1040 to 1076"; g show $P:src/world/lights.ts | awk 'NR>=1040 && NR<=1076 {print NR": "$0}' | cut -c1-260
echo "==== C. config: lines on shadows"; g grep -n -i -E 'shadow' $P -- config | cut -c42- | cut -c1-200 | awk 'NR<=40'
echo "==== D. src: the renderer's shadow words"; g grep -n -E 'shadowMap\.|shadow\.autoUpdate|shadow\.needsUpdate' $P -- src | cut -c42- | cut -c1-200 | awk 'NR<=25'
echo "==== E. src: lines that set castShadow: $(g grep -n -E 'castShadow' $P -- src | wc -l)"; g grep -n -E 'castShadow *=' $P -- src | cut -c42- | cut -c1-190 | awk 'NR<=40'
echo "==== F. src/faces/headcast.ts on the pair"; g show $P:src/faces/headcast.ts | awk '{print NR": "$0}' | cut -c1-230
echo "==== G. three.js of the clone: $(grep -m1 '"version"' $C/node_modules/three/package.json)"
for f in shadowmap_vertex shadowmap_pars_vertex; do p=$C/node_modules/three/src/renderers/shaders/ShaderChunk/$f.glsl.js; echo "-- $f: $(wc -c < $p) bytes, $(wc -l < $p) lines"; awk '{print NR": "$0}' $p | cut -c1-200; done
echo "-- how shapes are stored: WebGLMorphtargets.js"; grep -n -E 'vertexDataCount|width|height|Float32Array|DataArrayTexture|morphTargetsCount' $C/node_modules/three/src/renderers/webgl/WebGLMorphtargets.js | cut -c1-200 | awk 'NR<=30'
echo "==== H. head files: bytes by the pair's tree"; g ls-tree -l $P public/assets/men/ 2>&1 | cut -c1-200 | awk 'NR<=20'
echo "-- by stat: $(stat -c '%n %s B' /dev/shm/mi/b6374/draw/vince_tip.rough.glb 2>&1); sha256 $(sha256sum /dev/shm/mi/b6374/draw/vince_tip.rough.glb | cut -c1-16)"
echo "-- on disk in the clone now (work tree d3a519d4e): $(stat -c '%n %s B' $C/public/assets/men/vince-head.*.glb 2>&1 | tr '\n' ';')"
echo "==== I. my prints: points, triangles, shapes, draws"
for f in b7493/out/print_rough.json b7511/out/print_film.json b7529/out/print_rough.json; do echo "-- $f: $(grep -o -i -E '"[a-zA-Z]*(triangles|points|shapes|calls|draws|geometries|textures)[a-zA-Z]*": ?[0-9]+' $TR/$f | sort | uniq -c | tr '\n' ';' | tr -s ' ')"; done
echo "-- lines of my papers that hold triangles: $(grep -rl -i 'triangles' $TR/*/*.md | wc -l) papers"; grep -rn -i -E 'eyeball[^|]{0,80}triangles|triangles[^|]{0,80}eyeball|12,646|50,600' $TR/*/*.md | cut -c1-260 | awk 'NR<=14'
echo "==== seconds $(( $(date +%s) - t0 )); root $(df -m / | awk 'NR==2{print $4}') MB"
