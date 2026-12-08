#!/bin/bash
cd /tmp/wg
rm -f /tmp/felt/p38/done
bash pipeline/look/bench/table_pass38/draw.sh after > /tmp/felt/p38/after.log 2>&1; echo "after exit $?" >> /tmp/felt/p38/after.log
rm -rf /tmp/felt/p38/after; cp -r out/work/table_pass38/after /tmp/felt/p38/after
node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33 --top 60 > /tmp/felt/p38/drawlines.after.log 2>&1
npx tsc --noEmit -p . > /tmp/felt/p38/tsc.after.log 2>&1; echo "tsc exit $?" >> /tmp/felt/p38/tsc.after.log
date +%s > /tmp/felt/p38/done
