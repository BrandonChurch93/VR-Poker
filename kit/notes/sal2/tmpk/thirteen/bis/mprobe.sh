#!/bin/bash
# mprobe.sh <men's sha>: scratch merge (never pushed) of the join's next19 ac150967 with <sha>; the collar page's rough rows; back to my branch
cd /home/user/workspace/vr
x=$1
git branch -D scratch/sal2-bis >/dev/null 2>&1
git checkout -q -b scratch/sal2-bis ac150967 || { echo "MP checkout failed"; exit 1; }
if ! git -c user.name=x -c user.email=x@x merge -q --no-edit -X theirs $x > /tmp/k/thirteen/bis/merge.$x.log 2>&1; then
  echo "MP $x CONFLICT: $(git diff --name-only --diff-filter=U | tr '\n' ' ')"
  git merge --abort; git checkout -q agent/sal2-cap-made-on-inhand; git branch -D scratch/sal2-bis >/dev/null; exit 2
fi
o=/tmp/k/thirteen/bis/m.$x.log
pkill -f chrome-headless-shell 2>/dev/null
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar.browser.test.ts -t "rough: tie knot|B1712 \(6\)" > $o 2>&1
line=$(sed 's/\x1b\[[0-9;]*m//g' $o | grep -a -o "MEASURED B1712(6) rough.*" | head -1 | cut -c1-200)
echo "MP $x + ac150967 :: $line" | tee -a /tmp/k/thirteen/bis/mall.txt
git checkout -q agent/sal2-cap-made-on-inhand; git branch -D scratch/sal2-bis >/dev/null
git status --short | head -3
