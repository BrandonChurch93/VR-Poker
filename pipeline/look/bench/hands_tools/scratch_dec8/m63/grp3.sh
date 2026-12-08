#!/bin/bash
cd /home/user/workspace/VR-Poker
s=$(date +%s)
npx vitest run --project unit --project nights tests/hands. > /tmp/wp/m63/grp3.log 2>&1
echo "GRPDONE $(( $(date +%s) - s )) s" >> /tmp/wp/m63/grp3.log
