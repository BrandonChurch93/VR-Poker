#!/bin/bash
# chain2.sh: bars 6, 7 and 8. On the base, then on the build: the 14 files one at a time, then the table's group; then on the build the three whole nights. One run at a time.
cd /home/user/wt || exit 1
F="tests/table.handsteps.test.ts tests/table.handsteps.moreseeds.test.ts tests/table.touchlate.test.ts tests/table.touchtick.test.ts tests/table.twonights.test.ts tests/table.turnshort.test.ts tests/men.moneyhand.test.ts tests/men.reach.test.ts tests/men.reachlook.test.ts tests/men.followhand.test.ts tests/men.sip.test.ts tests/scene.sal.b720-hand-rule.test.ts tests/scene.sal.b931-gather.test.ts tests/scene.sal.handsteps.test.ts"
for H in 1a91aa96c63eb245c29101c11b2388ab61195f72 3370f4c608e1ed7eefe05b9f2c136648312ce02b; do
  [ "$(git status --short | wc -l)" = 0 ] || { touch /tmp/stamp/chain2.DIRTY; exit 1; }
  git checkout -q --detach $H || exit 1
  /tmp/stamp/file.sh $F
  /tmp/hand/group.sh $H /home/user/see/b6121
  touch /tmp/stamp/chain2.$(git rev-parse --short=8 $H).done
done
/tmp/hand/loose.sh 3370f4c6 4 10 16
touch /tmp/stamp/chain2.done
