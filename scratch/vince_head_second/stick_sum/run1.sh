#!/bin/bash
# run1.sh <name> <STICK json>: the stick's rows of a copy of tests/faces.head.vince.test.ts with the stick changed as the json says (a sum; no file is made)
cd /tmp/vh/game; S=$(date +%s)
STICK="$2" npx vitest run tests/zz_stick_sum.test.ts -t "toothpick" > /tmp/vh/stick/$1.log 2>&1; echo "exit $? in $(( $(date +%s) - S )) s" >> /tmp/vh/stick/$1.log
