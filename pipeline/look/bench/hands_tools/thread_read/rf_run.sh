#!/bin/bash
# run.sh: the new browser test run from its own commit, the tree clean at it; then the tree back at the standing commit.
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; C=$(cat /tmp/wp/rf/commit.txt); rm -f /tmp/wp/rf/run.done
[ "$(git status --short | wc -l)" = 0 ] || { echo "tree not clean" > /tmp/wp/rf/run.log; touch /tmp/wp/rf/run.done; exit 1; }
git checkout -q --detach $C 2> /tmp/wp/rf/co.log
echo "at $(git rev-parse HEAD) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}') start $(date -u +%H:%M:%S)" > /tmp/wp/rf/run.log
npx vitest run --project browser tests/hands.cuff-stitch-page.test.ts >> /tmp/wp/rf/run.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}') end $(date -u +%H:%M:%S)" >> /tmp/wp/rf/run.log
git checkout -q --detach ad2d9f1ee8b7127a2991735405909344eecc3fc0 2>> /tmp/wp/rf/co.log; echo "back at $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l)" >> /tmp/wp/rf/run.log
touch /tmp/wp/rf/run.done
