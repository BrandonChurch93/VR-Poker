#!/bin/bash
cd /tmp/wg
rm -f /tmp/felt/p38/done; mkdir -p /tmp/felt/p38
git checkout -q --detach 55bb11c6694c3eec8eeee832f6028f3d65f02018 && bash /home/user/workspace/VR-Poker/pipeline/look/bench/table_pass38/draw.sh before again > /tmp/felt/p38/before.log 2>&1; echo "before exit $?" >> /tmp/felt/p38/before.log
rm -rf /tmp/felt/p38/before; cp -r out/work/table_pass38/before /tmp/felt/p38/before
git checkout -q --detach cf0f5bccd1e1041d5f36e5cf24298af5f3ad7545 && bash pipeline/look/bench/table_pass38/draw.sh after > /tmp/felt/p38/after.log 2>&1; echo "after exit $?" >> /tmp/felt/p38/after.log
rm -rf /tmp/felt/p38/after; cp -r out/work/table_pass38/after /tmp/felt/p38/after
node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33 --top 60 > /tmp/felt/p38/drawlines.after.log 2>&1
npx tsc --noEmit -p . > /tmp/felt/p38/tsc.after.log 2>&1; echo "tsc exit $?" >> /tmp/felt/p38/tsc.after.log
date +%s > /tmp/felt/p38/done
