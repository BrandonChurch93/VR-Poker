#!/bin/bash
# tests8.sh X: on the scratch tip that is checked out, each test file alone, one after the other (no file edited, no limit touched).
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; X=$1; L=/tmp/wp/thr2/t8_$X.log; mkdir -p /tmp/wp/thr2/t8_$X; rm -f /tmp/wp/thr2/t8_$X.done
echo "head $(git rev-parse HEAD) changed $(git status --short | wc -l)" > $L
for n in cuff-button cuff sleeve-end sleeve-far-room sleeve-folds sleeve-frame sleeve-map sleeve-rib-turn cuff-hem cuff-hem-edge cuff-stitch cuff-weave-turn forearm one-watch upper-arm small-shadows; do
  t=tests/hands.$n.test.ts; s=$(date +%s); npx vitest run $t > /tmp/wp/thr2/t8_$X/$n.log 2>&1; e=$?
  echo "$t exit $e $(( $(date +%s)-s )) s | $(sed 's/\x1b\[[0-9;]*m//g' /tmp/wp/thr2/t8_$X/$n.log | grep -E '^ +Tests ' | tr -s ' ') | changed $(git status --short | wc -l)" >> $L
done; echo ALLDONE >> $L; touch /tmp/wp/thr2/t8_$X.done
