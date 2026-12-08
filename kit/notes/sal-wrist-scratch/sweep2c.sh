cd /home/user/workspace/VR-Poker
E="ONLY=6,8 CUT_LO=1 CUT_HI=8 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men"
r(){ n=$1; shift; env $E "$@" npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m237.$n.log 2>&1; echo "$n EXIT=$?" >> /tmp/m237.sum.txt; python3 /tmp/zz/sum.py < /tmp/m237.$n.log | grep -v ' R ' | cut -c1-150 >> /tmp/m237.sum.txt; }
r control.658to78 FORCE_AT=0.658 FORCE_TO=0.78
r control.658to74 FORCE_AT=0.658 FORCE_TO=0.74
r both66 FORCE_AT=0.800,0.658 FORCE_TO=0.66 ZZA=0.16 ZZLO=0.7 ZZHI=0.8
r both80 FORCE_AT=0.800,0.658 FORCE_TO=0.80 ZZA=0.16 ZZLO=0.7 ZZHI=0.8
r control.both80 FORCE_AT=0.800,0.658 FORCE_TO=0.80
cp /tmp/zz/zz.nshare.test.ts tests/zz.nshare.test.ts
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.nshare.test.ts > /tmp/m238.nshare.log 2>&1; echo "nshare EXIT=$?" >> /tmp/m237.sum.txt
touch /tmp/m237.done
