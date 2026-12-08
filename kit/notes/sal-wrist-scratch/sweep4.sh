cd /home/user/workspace/VR-Poker
while [ ! -f /tmp/m240.done ]; do sleep 5; done
B="CUT_LO=1 CUT_HI=8 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men HELD=2"
env $B FORCE_AT=0.800,0.658 FORCE_TO=0.80 npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m241.all.both80.log 2>&1; echo "EXIT=$?" >> /tmp/m241.all.both80.log
env $B FORCE_AT=0.800,0.658 FORCE_TO=0.66 npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m241.all.both66.log 2>&1; echo "EXIT=$?" >> /tmp/m241.all.both66.log
touch /tmp/m241.done
