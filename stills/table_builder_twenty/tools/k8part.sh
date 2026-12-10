#!/bin/bash
# /tmp/probe/k8part.sh: zz_k8under2 (the money under any part of a card whose row differs) for seeds 5 and 8 on the keys' trial and on the line's code before it, one run at a time.
cd /home/user/wt || exit 9
for tree in ba2ed3ab 0f22bc1a; do
  git -c gc.auto=0 checkout -q --detach $tree || exit 8
  cp /tmp/probe/zz_k8under2.test.ts tests/
  for S in 5 8; do
    ZZ_SEED=$S ZZ_AT=$(cat /tmp/k8under.at.$S.txt) ZZ_OUT=/tmp/k8under2.$tree.s$S.txt NO_COLOR=1 npx vitest run --project unit tests/zz_k8under2.test.ts > /tmp/k8under2.$tree.s$S.raw.txt 2>&1
  done
  rm -f tests/zz_k8under2.test.ts
done
git -c gc.auto=0 checkout -q scratch/keysend
echo "DONE $(git rev-parse HEAD) $(git status --short | wc -l)" > /tmp/k8part.done
