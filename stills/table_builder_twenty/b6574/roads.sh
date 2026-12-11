#!/bin/bash
# roads.sh <seed>: the cast of the roads probe on a detached checkout of ab14c7dc, one seed.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
git checkout -q --detach ab14c7dca897ad30ac0e9403bdc5d7d57abc7eb1 || exit 1
D=/dev/shm/b6574; f=$D/roads.seed$1.ab14c7dc.raw.txt
cp /tmp/b6574/zz_roads_cast.test.ts tests/zz_roads.test.ts
{ echo "commit $(git rev-parse HEAD), the probe tests/zz_roads.test.ts untracked beside; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_SEED=$1 ZZ_OUT=$D/roads.seed$1.ab14c7dc.out.txt NO_COLOR=1 npx vitest run --project unit tests/zz_roads.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_roads.test.ts; echo "after: status $(git status --short | wc -l)" >> $f
