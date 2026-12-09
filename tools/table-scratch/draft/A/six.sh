#!/usr/bin/env bash
# The six files of the split of join.oneglass, each ALONE, one after the other; the time of each.
cd /home/user/workspace/VR-Poker
L=/tmp/felt/g/six; rm -f $L.*
for f in rough.2 rough.5 rough.9 film.2 film.5 film.9; do
  s=$(date +%s)
  npx vitest run tests/join.oneglass.$f.test.ts > $L.$f.log 2>&1
  echo "$f exit $? wall $(( $(date +%s) - s )) s" >> $L.times
done
date +%s > $L.done
