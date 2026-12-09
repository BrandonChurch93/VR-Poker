#!/bin/bash
# run.sh <scratch> : the follow's read in that scratch
d=$1; cd /tmp/gen/$d || exit 1
s=$(date +%s); echo "$d START $(TZ=America/Boise date)" >> /tmp/gen/wr/follow3/times
F3_OUT=/tmp/gen/wr/follow3/out.$d.txt npx vitest run --project unit tests/zz_follow3.test.ts > /tmp/gen/wr/follow3/run.$d.log 2>&1
echo "$d exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> /tmp/gen/wr/follow3/times
touch /tmp/gen/wr/follow3/$d.done
