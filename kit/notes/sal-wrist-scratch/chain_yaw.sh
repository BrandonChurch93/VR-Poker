# The shoulders' yaw of his step (B4498 (2)): yaw_hook.py laid uncommitted on a local branch, three prints, one at a time.
cd /home/user/workspace/VR-Poker
E="FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men"
env $E TIER=film SEEDS=2 npx vitest run --project unit tests/zz.yawstep > /tmp/zz/yaw.film2.log 2>&1; echo "EXIT=$?" >> /tmp/zz/yaw.film2.log
env $E PRESET=night.later SEEDS=1987 npx vitest run --project unit tests/zz.yawstep > /tmp/zz/yaw.later1987.log 2>&1; echo "EXIT=$?" >> /tmp/zz/yaw.later1987.log
env $E SEEDS=1987,3 npx vitest run --project unit tests/zz.yawstep > /tmp/zz/yaw.ctl1987-3.log 2>&1; echo "EXIT=$?" >> /tmp/zz/yaw.ctl1987-3.log
touch /tmp/zz/yaw3.done
