#!/bin/bash
# count.sh <preset> <list: read|""> <tag>: one run of the stamp-count probe, with a dump of every stamp, on the checked-out commit, seeds 1 to 24.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6121; f=$D/zz_s21count.$3.on$S.log
cp /tmp/stamp/zz_s21count.test.ts tests/zz_s21count.test.ts
{ echo "commit $(git rev-parse HEAD), a probe, preset $1, the sound's list ${2:-not read}; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_DUMP=$D/dump.$3.on$S.jsonl ZZ_PRESET=$1 ZZ_LIST=$2 ZZ_SEEDS=$(seq -s, 1 24) NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s21count.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_s21count.test.ts; echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/stamp/done.$3.$S
