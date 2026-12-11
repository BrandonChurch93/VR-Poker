#!/bin/bash
# run.sh <tag> <kind: probe|file> [tests/x.test.ts]: one run on the checked-out commit, nothing beside.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6108; f=$D/$1.on$S.log; T=$3
[ "$2" = probe ] && { cp /tmp/keysa/zz_keysa.test.ts tests/zz_keysa.test.ts; T=tests/zz_keysa.test.ts; }
{ echo "HEAD $(git rev-parse HEAD) changes before the probe was laid: 0"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights $T 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } > $f 2>&1
[ "$2" = probe ] && rm -f tests/zz_keysa.test.ts
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/keysa/done.$1.$S
