#!/bin/bash
# chain.sh: the four count reads on the build, then the same four on the base; one run at a time.
cd /home/user/wt || exit 1
for H in 3370f4c608e1ed7eefe05b9f2c136648312ce02b 1a91aa96c63eb245c29101c11b2388ab61195f72; do
  [ "$(git status --short | wc -l)" = 0 ] || { touch /tmp/stamp/chain.DIRTY; exit 1; }
  git checkout -q --detach $H || exit 1
  /tmp/stamp/count.sh hand.whole "" hand.nolist
  /tmp/stamp/count.sh hand.whole read hand.list
  /tmp/stamp/count.sh night.first "" night.nolist
  /tmp/stamp/count.sh night.first read night.list
done
touch /tmp/stamp/chain.done
