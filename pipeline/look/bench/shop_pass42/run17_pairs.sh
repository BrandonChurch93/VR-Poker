#!/bin/bash
# rough pairs of the seventeen at the commit wt-dev stands on
cd /home/user/workspace/wt-dev
export VRPOKER_AGENT=shop_builder_thirtyone
for t in darts lighter glass whiskey_bottle peanuts hairspray extinguisher tonic beer flare firecrackers bottle_rocket clippers boombox dice quarters ball; do
  [ -f /tmp/b656/before_rough/$t.run.txt ] || continue
  [ "$t" = camera ] && continue
  node pipeline/look/bench/shop_tools/seat3x.mjs --tier rough --out /tmp/b656/B_rough --preset shop.$t --frame 560 --aim things --name $t > /tmp/b656/B_rough/$t.run.txt 2>&1
  echo "$t pair done $(date -u +%H:%M:%S) exit $?"
done
echo ALL PAIRS DONE
