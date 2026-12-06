#!/bin/bash
cd /home/user/workspace/wt-dev
export VRPOKER_AGENT=shop_builder_thirtyone
for t in "$@"; do
  node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset shop.$t --frame 560 > /tmp/b656/B_rough/$t.drawlines.run.txt 2>&1
  cp out/work/whole_game_join1/drawlines_rough_shop.${t}_560.json /tmp/b656/B_rough/$t.drawlines.json
  cp out/work/whole_game_join1/drawlines_rough_shop.${t}_560.json.record.json /tmp/b656/B_rough/$t.drawlines.json.record.json
  echo "$t lines done $(date -u +%H:%M:%S)"
done
echo ALL LINES DONE
