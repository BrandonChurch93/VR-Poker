#!/bin/bash
# PRINTS, not proofs: each still is drawn from 83af933e with ONE temporary, uncommitted edit in src/hands/clay-pose.ts.
export VRPOKER_AGENT=hands_unit_twentyfive
cd /tmp/wp/wt2
O=/tmp/wp/hp/t_parts; mkdir -p $O
for v in tex shadow flat; do
  [ -z "$(git status --porcelain)" ] || { echo "tree not clean before $v" > $O/err; exit 1; }
  python3 - "$v" <<'PY'
import sys
v=sys.argv[1]; p='src/hands/clay-pose.ts'; s=open(p).read()
a='''      const m = one as unknown as Compiled | undefined;
      if (!m || m.userData?.sleeveThin === SLEEVE_THIN_GLSL.key) continue;'''
assert a in s
add={'tex':'      if (one) { (one as any).map = null; (one as any).needsUpdate = true; }\n',
     'shadow':'      mesh.receiveShadow = false;\n',
     'flat':'      if (one) { (one as any).flatShading = true; (one as any).needsUpdate = true; }\n'}[v]
s=s.replace(a, add+a); open(p,'w').write(s)
PY
  mkdir -p $O/$v
  node pipeline/look/bench/hands_tools/head_press.mjs --tier rough --out $O/$v --hold 399 --places brow > $O/$v.log 2>&1
  git diff --stat | tail -1 > $O/$v.diff.txt
  git checkout -q -- .
done
git status --porcelain | wc -l > $O/changes_after.txt
echo done > $O/all.done
