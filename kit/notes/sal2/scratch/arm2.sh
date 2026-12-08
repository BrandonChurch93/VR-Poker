#!/bin/bash
# cells: stands (2279e46a4's serve.ts) | arm (b29d3963's) | both (b29d3963's with the fingers' line 1732 cloned)
cd /home/user/workspace/vr
cp /tmp/k/thirteen/zz.arm2.test.ts tests/zz.arm2.test.ts
for cell in stands arm both; do
  git checkout -q src/scenes/sal/built/serve.ts
  if [ "$cell" = stands ]; then git show 2279e46a4:src/scenes/sal/built/serve.ts > src/scenes/sal/built/serve.ts; fi
  if [ "$cell" = both ]; then python3 - <<'P'
p='src/scenes/sal/built/serve.ts'
s=open(p).read()
a="if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion, gw);"
assert s.count(a)==1
open(p,'w').write(s.replace(a,"if (b) b.quaternion.slerpQuaternions(chain.savedQ[j]!, b.quaternion.clone(), gw);"))
P
  fi
  ARM2_CELL=$cell FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.arm2.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "ARM2|Tests |Error" | cut -c1-300
done
git checkout -q src/scenes/sal/built/serve.ts
rm -f tests/zz.arm2.test.ts
git status --short
