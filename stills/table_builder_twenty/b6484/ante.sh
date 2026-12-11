#!/bin/bash
# ante.sh: the seed 15 ante (night.first, silent lengths, stack.Sal.20 and stack.Sal.21, ticks 25870 to 25960) on the checked-out commit.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/dev/shm/b6484; f=$D/zz_s15ante.on$S.log
cp /tmp/b6484/zz_s15ante.test.ts tests/zz_s15ante.test.ts
{ echo "commit $(git rev-parse HEAD), a probe, night.first, the sound's list not read; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_PRESET=night.first ZZ_SEED=15 ZZ_ID=stack.Sal.20,stack.Sal.21 ZZ_FROM=25870 ZZ_TO=25960 NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s15ante.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_s15ante.test.ts; echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/b6484/done.ante.$S
