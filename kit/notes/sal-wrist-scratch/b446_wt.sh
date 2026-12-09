cd /home/user/workspace/VR-Poker
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/$f > /tmp/m378.$f.log 2>&1; echo "EXIT=$?" >> /tmp/m378.$f.log
done
touch /tmp/m378.done
