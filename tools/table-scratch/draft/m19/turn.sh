#!/bin/bash
# old and new turn about, the load said before each
cd /tmp/wt2
for i in 1 2; do for w in old new; do
  cp /tmp/draft/m19/$w/letgo.ts /tmp/draft/m19/$w/things.ts src/scenes/table/
  echo "$w turn $i load $(cut -d' ' -f1 /proc/loadavg) $(TZ=America/Denver date +%T)"
  npx vitest run --project unit tests/zz_ahead 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "^SUM|place 566, 20 mm" | cut -c1-330
done; done
