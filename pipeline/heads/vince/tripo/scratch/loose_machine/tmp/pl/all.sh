#!/usr/bin/env bash
cd /tmp/vh/join; rm -f /tmp/vh/pl/A.txt /tmp/vh/pl/B.txt /tmp/vh/pl/N.txt /tmp/vh/pl/done /tmp/vh/pl/log.*; git rev-parse HEAD > /tmp/vh/pl/commit; git status --porcelain | grep -v node_modules | wc -l > /tmp/vh/pl/changes
F=($(ls tests/faces.*.test.ts)); H=($(ls tests/head.*.test.ts)); n=${#F[@]}; h=$((n / 2 + 6))
( s=$(date +%s); npx tsc --noEmit > /tmp/vh/pl/tsc.log 2>&1; echo "tsc exit $? in $(( $(date +%s) - s )) s" > /tmp/vh/pl/tsc.txt; bash /tmp/vh/pl/one.sh /tmp/vh/pl/A.txt "${F[@]:0:$h}" ) &
( bash /tmp/vh/pl/one.sh /tmp/vh/pl/B.txt "${H[@]}" "${F[@]:$h}" ) &
wait
bash /tmp/vh/pl/one.sh /tmp/vh/pl/N.txt tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts
git status --porcelain | grep -v node_modules | wc -l > /tmp/vh/pl/changes_after; touch /tmp/vh/pl/done
