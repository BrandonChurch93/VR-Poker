#!/bin/bash
cd /tmp/gen/h19f
W=/tmp/gen/wr/fold3
for t in men.wrists60 scene.vince.body-wholestep scene.donnie.body-wholestep men.rowswhole; do
  s=$(date +%s)
  npx vitest run --project unit tests/$t.test.ts > $W/$t.after.log 2>&1
  echo "$t exit $? $(( $(date +%s)-s )) s $(sed 's/\x1b\[[0-9;]*m//g' $W/$t.after.log | grep -E '^ +Tests ' | tr -s ' ')" >> $W/times
done
touch $W/run2.done
