#!/bin/bash
# run.sh <tag>: the seed 4 probe on the checked-out commit, one run, nothing beside. Env ZZ_* passed through.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6193; f=$D/$1.on$S.log
cp /tmp/seed4/zz_s4card.test.ts tests/zz_s4card.test.ts
{ echo "HEAD $(git rev-parse HEAD) changes before the probe was laid: 0"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_SEED=4 NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s4card.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } > $f
rm -f tests/zz_s4card.test.ts
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/seed4/done.$1.$S
