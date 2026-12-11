#!/bin/bash
# men.sh <tag> <deals: 1|""> <list: read|"">: one run of the seed 21 probe (hand.whole, ticks 7350 to 7480) on the checked-out commit.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6121; f=$D/zz_s21men.$1.on$S.log
cp /tmp/s21/zz_s21men.test.ts tests/zz_s21men.test.ts
{ echo "commit $(git rev-parse HEAD), a probe, deals ${2:-no}, the sound's list ${3:-not read}; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_SEED=21 ZZ_ID=card.6,card.17,card.47 ZZ_FROM=7350 ZZ_TO=7480 ZZ_DEALS=$2 ZZ_LIST=$3 NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_s21men.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $f 2>&1
rm tests/zz_s21men.test.ts; echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/stamp/done.men.$1.$S
