#!/bin/bash
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6273; mkdir -p $D; f=$D/pile3.$ZZ_MODE.on$S.log
cp /tmp/keysa/zz_pile3.test.ts tests/zz_pile3.test.ts
{ echo "HEAD $(git rev-parse HEAD) changes before the probe was laid: 0"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_pile3.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; } > $f
rm -f tests/zz_pile3.test.ts
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/keysa/done.pile3.$ZZ_MODE.$S
