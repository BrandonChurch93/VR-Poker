#!/bin/sh
# B446 on tmp/merge-sipturn (the lay 3fe58d32 merged onto the upper tip): tsc, then the three files, one at a time.
cd /home/user/workspace/VR-Poker
npx tsc --noEmit > /tmp/zz/b446.sipturn.tsc.log 2>&1; echo "tsc=$?" >> /tmp/zz/b446.sipturn.tsc.log
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  npx vitest run --project unit tests/$f > /tmp/zz/b446.sipturn.$f.log 2>&1; echo "EXIT=$?" >> /tmp/zz/b446.sipturn.$f.log
done
touch /tmp/zz/b446.sipturn.done
