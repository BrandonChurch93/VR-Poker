#!/bin/bash
cd /tmp/gen/h19f; W=/tmp/gen/wr/fold5
s=$(date +%s); FOLD_OUT=$W/after npx vitest run --project unit tests/zz_folddump.test.ts > $W/dump.after.log 2>&1
echo "dump after exit $? $(( $(date +%s)-s )) s (lane 2, ended $(TZ=America/Boise date +%T))" >> $W/times
for t in men.foldcard men.wrists60 men.rowswhole; do
  s=$(date +%s); npx vitest run --project unit tests/$t.test.ts > $W/$t.after.log 2>&1
  echo "$t exit $? $(( $(date +%s)-s )) s (lane 2, ended $(TZ=America/Boise date +%T)) $(sed 's/\x1b\[[0-9;]*m//g' $W/$t.after.log | grep -E '^ +Tests ' | tr -s ' ')" >> $W/times
done
touch $W/lane2.done
