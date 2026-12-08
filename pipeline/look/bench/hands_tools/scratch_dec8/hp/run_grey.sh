#!/bin/bash
cd /tmp/wp/wt2
python3 - <<'PY'
p='src/hands/clay-pose.ts'; s=open(p).read()
a='''      const m = one as unknown as Compiled | undefined;
      if (!m || m.userData?.sleeveThin === SLEEVE_THIN_GLSL.key) continue;'''
assert a in s
add='''      if (one) { const o = one as any; o.map = null; o.color?.setRGB?.(0.18, 0.18, 0.18); o.needsUpdate = true; }
'''
open(p,'w').write(s.replace(a, add+a))
PY
mkdir -p /tmp/wp/hp/t_parts/grey
timeout 280 node pipeline/look/bench/hands_tools/head_press.mjs --tier rough --out /tmp/wp/hp/t_parts/grey --hold 399 --places brow > /tmp/wp/hp/t_parts/grey.log 2>&1
git checkout -q -- .
echo GREYDONE $(git status --porcelain | wc -l) >> /tmp/wp/hp/t_parts/grey.log
