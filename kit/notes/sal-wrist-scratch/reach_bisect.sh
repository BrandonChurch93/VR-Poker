cd /home/user/workspace/VR-Poker
for c in "$@"; do
  git checkout -q --detach $c || { echo "CHECKOUT FAILED $c" > /tmp/m334.$c.log; continue; }
  SEEDS=${SEEDS:-2} FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.vincereach tests/zz.donniereach -t "his right hold stands" > /tmp/m334.$c.log 2>&1; echo "EXIT=$?" >> /tmp/m334.$c.log
done
git checkout -q agent/sal-body-wholestep-on-inhand
touch /tmp/m334.done
