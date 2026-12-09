#!/bin/bash
# cells: stands | fingers | arm | both
cd /home/user/workspace/vr
for cell in stands fingers arm both; do
  git checkout -q src/scenes/sal/built/serve.ts
  python3 - "$cell" <<'P'
import sys
cell=sys.argv[1]
p='src/scenes/sal/built/serve.ts'
s=open(p).read()
if cell in('fingers','both'):
    a="if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion, gw);"
    assert s.count(a)==1
    s=s.replace(a,"if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion.clone(), gw);")
if cell in('arm','both'):
    for n in('Upper','Fore','Hand'):
        l=n.lower()
        a=f"arm.{l}.quaternion.slerpQuaternions(_saved{n}, arm.{l}.quaternion, qBlend);"
        assert s.count(a)==1
        s=s.replace(a,f"arm.{l}.quaternion.slerpQuaternions(_saved{n}, arm.{l}.quaternion.clone(), qBlend);")
open(p,'w').write(s)
P
  echo "CELL $cell"
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.fing.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "FING|Tests |Error" | cut -c1-1800
done
git checkout -q src/scenes/sal/built/serve.ts
git status --short
