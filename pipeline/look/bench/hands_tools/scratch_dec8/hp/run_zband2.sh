#!/bin/bash
cd /tmp/wp/wt2
git checkout -q agent/blender-hands-read-sal-m || exit 1
[ -z "$(git status --porcelain)" ] || { echo dirty; exit 1; }
python3 - <<'PY'
p='src/hands/clay-pose.ts'; s=open(p).read()
a='''.replace(CLIP, `${CLIP}\\n\\t${SLEEVE_THIN_GLSL.fragmentBody}`)'''
assert a in s
b=a+'''.replace("#include <dithering_fragment>", "#include <dithering_fragment>\\n\\tif ( vSleeveZ >= 0.0 ) { float k = floor( vSleeveZ / 0.02 ); gl_FragColor = vec4( 0.15 + 0.85 * mod( k, 2.0 ), 0.15 + 0.85 * mod( floor( k / 2.0 ), 2.0 ), 0.15 + 0.85 * mod( floor( k / 4.0 ), 2.0 ), 1.0 ); }")'''
open(p,'w').write(s.replace(a,b))
PY
mkdir -p /tmp/wp/hp/t_zband2
timeout 280 node pipeline/look/bench/hands_tools/head_press.mjs --tier rough --out /tmp/wp/hp/t_zband2 --hold 399 --places forehead > /tmp/wp/hp/t_zband2/run.log 2>&1
git checkout -q -- .
echo ZDONE $(git status --porcelain | wc -l) >> /tmp/wp/hp/t_zband2/run.log
