#!/bin/bash
# /tmp/probe/k8all.sh: K8's new row's reads for seeds 3 and 5, one run at a time.
cp /tmp/worldlog.09c7bcdb.5.txt /tmp/worldlog.ba2ed3ab.5.txt
cp /tmp/k8ends.09c7bcdb.s5.txt /tmp/k8ends.ba2ed3ab.s5.txt
cp /tmp/k8ends.09c7bcdb.s3.txt /tmp/k8ends.ba2ed3ab.s3.txt
cd /home/user/wt || exit 9
for tree in ba2ed3ab 0f22bc1a; do
  git -c gc.auto=0 checkout -q --detach $tree || exit 8
  cp /tmp/probe/zz_worldlog.test.ts tests/
  ZZ_SEED=3 ZZ_OUT=/tmp/worldlog.$tree.3.txt NO_COLOR=1 npx vitest run --project unit tests/zz_worldlog.test.ts > /tmp/worldlog.$tree.3.raw.txt 2>&1
  rm -f tests/zz_worldlog.test.ts
done
git -c gc.auto=0 checkout -q scratch/keysend
python3 /tmp/probe/k8at.py 3 0f22bc1a ba2ed3ab > /tmp/k8at.txt; python3 /tmp/probe/k8at.py 5 0f22bc1a ba2ed3ab >> /tmp/k8at.txt
/tmp/probe/k8seed2.sh 3; /tmp/probe/k8seed2.sh 5
echo "DONE $(git rev-parse HEAD) $(git status --short | wc -l)" > /tmp/k8all.done
