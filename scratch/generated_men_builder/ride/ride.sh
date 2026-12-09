#!/bin/bash
# ride.sh <scratch> <letgo> <out prefix>
d=$1; cd /tmp/gen/$d || exit 1
cp /tmp/gen/wr/ride/zz_ride2.test.ts tests/zz_ride2.test.ts.tmp && mv -f tests/zz_ride2.test.ts.tmp tests/zz_ride2.test.ts
s=$(date +%s); RIDE_LETGO=$2 RIDE_OUT=$3 timeout 300 npx vitest run --project unit tests/zz_ride2.test.ts > /tmp/gen/wr/ride/run.$3.log 2>&1; echo "$3 exit $? $(( $(date +%s) - s )) s"
rm -f tests/zz_ride2.test.ts
