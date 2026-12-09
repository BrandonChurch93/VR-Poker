#!/bin/sh
# B4857 (3): the trace of Vince's left wrist's longest steps on e965d5e7 (detached), three nights, one run each.
cd /home/user/workspace/VR-Poker
for plan in "2:43368:43400" "1987:29888:29920" "3:81304:81336"; do
  seed=${plan%%:*}; rest=${plan#*:}; lo=${rest%%:*}; hi=${rest#*:}
  SEED=$seed LO=$lo HI=$hi FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.vincewrist > /tmp/zz/vw.$seed.log 2>&1; echo "EXIT=$?" >> /tmp/zz/vw.$seed.log
done
touch /tmp/zz/vw.done
