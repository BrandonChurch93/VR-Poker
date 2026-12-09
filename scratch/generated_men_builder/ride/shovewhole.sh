#!/bin/bash
# shovewhole.sh <scratch> <out prefix>
d=$1; cd /tmp/gen/$d || exit 1
cp /tmp/gen/wr/ride/zz_shovewhole.test.ts tests/zz_shovewhole.test.ts.tmp && mv -f tests/zz_shovewhole.test.ts.tmp tests/zz_shovewhole.test.ts
s=$(date +%s); SHOVE_OUT=/tmp/gen/wr/ride/$2 timeout 600 npx vitest run --project unit tests/zz_shovewhole.test.ts > /tmp/gen/wr/ride/runs.$2.log 2>&1; echo "$2 exit $? $(( $(date +%s) - s )) s"
rm -f tests/zz_shovewhole.test.ts
