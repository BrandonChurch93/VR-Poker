#!/bin/bash
# s10.sh <commit>: Sal's top-up of seed 10 (night.first, silent lengths, ticks 28832 to 28925) on a detached checkout of <commit>.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
git checkout -q --detach $1 || exit 1
S=$(git rev-parse --short=8 HEAD); D=/dev/shm/b6574; f=$D/zz_s10topup.on$S.log
cp /tmp/b6484/zz_s15ante.test.ts tests/zz_s15ante.test.ts
{ echo "commit $(git rev-parse HEAD), a probe, night.first, the sound's list not read; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_PRESET=night.first ZZ_SEED=10 ZZ_ID=stack.Sal.20,stack.Sal.21,stack.Sal.22,stack.Sal.23,stack.Sal.24,stack.Sal.25,stack.Sal.26,stack.Sal.27,stack.Sal.28,stack.Sal.29,stack.Sal.30,stack.Sal.31,stack.Sal.32,stack.Sal.33,stack.Sal.34,stack.Sal.35,stack.Sal.36,stack.Sal.37,stack.Sal.38,stack.Sal.39 ZZ_FROM=28832 ZZ_TO=28925 NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s15ante.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_s15ante.test.ts; echo "after: status $(git status --short | wc -l)" >> $f
