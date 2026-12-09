#!/bin/bash
# E3 of the fourth form's bars: the read's part (B) with the form (h19t) and without it (h19f); the probe is laid in and taken out.
O=/tmp/gen/wr/follow4/e3
until [ -f /tmp/gen/wr/follow4/g35/siplooks.done ]; do sleep 5; done
for d in h19t h19f; do
  cd /tmp/gen/$d || exit 1
  cp /tmp/gen/wr/follow3/zz_follow3b.test.ts tests/zz_follow3b.test.ts.tmp~ && mv -f tests/zz_follow3b.test.ts.tmp~ tests/zz_follow3b.test.ts
  s=$(date +%s); echo "$d START $(TZ=America/Boise date +%T)" >> $O/times
  F3_OUT=$O/outb.$d.txt npx vitest run --project unit tests/zz_follow3b.test.ts > $O/runb.$d.log 2>&1
  echo "$d exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
  rm -f tests/zz_follow3b.test.ts
done
touch $O/done
