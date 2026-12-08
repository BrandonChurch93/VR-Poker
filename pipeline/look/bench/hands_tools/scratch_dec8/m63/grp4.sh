#!/bin/bash
cd $1
s=$(date +%s)
npx vitest run --project unit --project nights tests/hands. > /tmp/wp/m63/grp_$2.log 2>&1
echo "GRPDONE $(( $(date +%s) - s )) s" >> /tmp/wp/m63/grp_$2.log
