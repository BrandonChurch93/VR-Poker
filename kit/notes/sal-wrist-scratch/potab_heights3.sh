# A third pair, film, the heights-list scratch over e766ee68 (after first this time, then before).
cd /home/user/workspace/VR-Poker
run() { ACT="pull in the pot" TIERS=film SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m362.film.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m362.film.$1.log; }
run after3
git stash -q
run before3
git stash pop -q
touch /tmp/m362.film3.done
