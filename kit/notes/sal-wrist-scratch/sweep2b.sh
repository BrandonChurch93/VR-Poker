cd /home/user/workspace/VR-Poker
for at in 0.800 0.658; do for v in 0.66 0.68 0.70 0.72 0.74 0.76 0.78 0.80; do
  if [ "$at" = "0.658" ] && [ "$v" = "0.66" ]; then continue; fi
  FORCE_AT=$at FORCE_TO=$v ZZA=0.16 ZZLO=0.7 ZZHI=0.8 ONLY=6,8 CUT_LO=1 CUT_HI=8 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.seeds8.test.ts > /tmp/m236.$at.$v.log 2>&1
  echo "AT=$at V=$v EXIT=$?" >> /tmp/m236.sum.txt
  python3 /tmp/zz/sum.py < /tmp/m236.$at.$v.log | grep -v ' R ' | cut -c1-150 >> /tmp/m236.sum.txt
done; done
touch /tmp/m236.done
