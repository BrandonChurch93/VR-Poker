#!/bin/bash
# run17.sh <tag>: the laying-tick probe on the checked-out commit, one run, nothing beside. Env ZZ_* passed through.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6254; mkdir -p $D; f=$D/$1.on$S.log
cp /tmp/seed4/zz_s17lay.test.ts tests/zz_s17lay.test.ts
{ echo "SEED $ZZ_SEED IDS $ZZ_IDS WIN $ZZ_WIN STOP $ZZ_STOP"; echo "HEAD $(git rev-parse HEAD) changes before the probe was laid: 0"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s17lay.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } > $f
rm -f tests/zz_s17lay.test.ts
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/seed4/done.$1.$S
