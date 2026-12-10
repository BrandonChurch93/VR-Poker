#!/bin/bash
# /tmp/hand/loose.sh <tree8> <seed>...: zz_loose on a clean checkout of <tree8>, one seed after the other, nothing beside.
cd /home/user/wt || exit 9
T=$1; shift; W=/home/user/see/b5880w
[ "$(git rev-parse --short=8 HEAD)" = "$T" ] || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
cp /tmp/hand/zz_loose.test.ts tests/zz_loose.test.ts
for s in "$@"; do L=$W/loose.$T.s$s.log; { echo "HEAD $(git rev-parse HEAD)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; } > $L; ZZ_SEED=$s NO_COLOR=1 npx vitest run --project unit --project nights tests/zz_loose.test.ts >> $L 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $L; done
rm -f tests/zz_loose.test.ts
echo "after: status $(git status --short | wc -l)" >> $L
touch $W/loose.$T.done
