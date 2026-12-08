#!/bin/bash
/tmp/wp/m63/b446w.sh
cp /tmp/wp/m63/b446w.txt /tmp/wp/m63/b446_read6.txt
cd /tmp/wp/wt2
s=$(date +%s); npx vitest run --project unit --project nights tests/hands. > /tmp/wp/m63/grp_join6.log 2>&1; echo "GRPDONE $(( $(date +%s)-s )) s" >> /tmp/wp/m63/grp_join6.log
s=$(date +%s); npx vitest run --project unit --project nights tests/hands.stroke-calls.test.ts > /tmp/wp/m63/sc_join6.log 2>&1; echo "SCDONE $(( $(date +%s)-s )) s" >> /tmp/wp/m63/sc_join6.log
