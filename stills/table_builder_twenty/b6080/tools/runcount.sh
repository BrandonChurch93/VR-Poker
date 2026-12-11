#!/bin/bash
# runcount.sh <preset> <list: read|""> <seeds> <tag>: one run of the stamp-count probe on the checked-out commit.
cd /home/user/wt || exit 1
cp /tmp/s21/zz_s21count.test.ts tests/zz_s21count.test.ts; f=/home/user/see/b6080/zz_s21count.$4.on0743e0b4.log
{ echo "commit $(git rev-parse HEAD), a probe, preset $1, the sound's list ${2:-not read}; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_PRESET=$1 ZZ_LIST=$2 ZZ_SEEDS=$3 npx vitest run --project unit --project nights tests/zz_s21count.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_s21count.test.ts; touch /tmp/s21/done.$4
