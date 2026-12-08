cd /home/user/workspace/VR-Poker
B="CUT_LO=1 CUT_HI=8 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men HELD=2"
env $B npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m240.all.log 2>&1; echo "all11 EXIT=$?" >> /tmp/m240.sum.txt
python3 /tmp/zz/sum.py < /tmp/m240.all.log | cut -c1-150 >> /tmp/m240.sum.txt
touch /tmp/m240.all.done
r(){ n=$1; shift; env $B ONLY=6,8 "$@" npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m240.$n.log 2>&1; echo "$n EXIT=$?" >> /tmp/m240.sum.txt; python3 /tmp/zz/sum.py < /tmp/m240.$n.log | grep -v ' R ' | cut -c1-150 >> /tmp/m240.sum.txt; }
r both66 FORCE_AT=0.800,0.658 FORCE_TO=0.66
r both80 FORCE_AT=0.800,0.658 FORCE_TO=0.80
for v in 0.80 0.78 0.76 0.74 0.72 0.70 0.68; do r at658.$v FORCE_AT=0.658 FORCE_TO=$v; done
for v in 0.66 0.68 0.70 0.72 0.74 0.76 0.78 0.80; do r at800.$v FORCE_AT=0.800 FORCE_TO=$v; done
touch /tmp/m240.done
