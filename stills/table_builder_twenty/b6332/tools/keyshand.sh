#!/bin/bash
# keyshand.sh: the keys' drawn place against the world's on the nights of ZZ_SEEDS, on the checked-out commit (clean), one run, nothing beside.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6332; f=$D/keyshand.${ZZ_TAG:-all}.on$S.log
cp /tmp/b6332/zz_keyshand.test.ts tests/zz_keyshand.test.ts
{ echo "HEAD $(git rev-parse HEAD) changes before the probe was laid: 0"; echo "SEEDS $ZZ_SEEDS"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_keyshand.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } > $f 2>&1
rm -f tests/zz_keyshand.test.ts
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/b6332/done.${ZZ_TAG:-all}.$S
