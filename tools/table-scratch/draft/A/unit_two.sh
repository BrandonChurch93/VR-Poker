#!/bin/bash
# unit_two.sh <name> <list>: the hands' mouse-reach alone first, then the unit's files in one run.
n=$1; L=/tmp/felt/g/u2_$n; rm -f $L.*
f=tests/hands.mouse-reach.test.ts; s=$(date +%s); npx vitest run $f > $L.$(basename $f .test.ts).log 2>&1; e=$?
echo "$f exit $e wall $(( $(date +%s) - s )) s" >> $L.times
s=$(date +%s); xargs npx vitest run < $2 > $L.unit.log 2>&1; echo "unit exit $? wall $(( $(date +%s) - s )) s" >> $L.times
git write-tree > $L.done
