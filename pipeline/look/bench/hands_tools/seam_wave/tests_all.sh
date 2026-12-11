#!/bin/bash
# tests_all.sh X: on the commit that is checked out, every tests/hands.*.test.ts alone, one after the other, as the files stand
# (no file edited, no limit touched). hands.normal-sign runs in the project `browser`, where vite.config.ts lists it.
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; X=$1; D=/tmp/wp/seam/t_$X; L=/tmp/wp/seam/t_$X.log; mkdir -p $D; rm -f /tmp/wp/seam/t_$X.done
echo "head $(git rev-parse HEAD) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $L
for f in tests/hands.*.test.ts; do
  n=$(basename $f .test.ts); P=""; [ "$n" = "hands.normal-sign" ] && P="--project browser"
  s=$(date +%s); npx vitest run $P $f --reporter=default --reporter=json --outputFile.json=$D/$n.json > $D/$n.log 2>&1; e=$?
  echo "$f exit $e $(( $(date +%s)-s )) s | $(sed 's/\x1b\[[0-9;]*m//g' $D/$n.log | grep -E '^ +Tests ' | tr -s ' ') | changed $(git status --short | wc -l)" >> $L
done; echo "ALLDONE free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $L; touch /tmp/wp/seam/t_$X.done
