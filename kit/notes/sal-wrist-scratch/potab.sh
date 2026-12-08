cd /home/user/workspace/VR-Poker
run() { ACT="pull in the pot" TIERS=film SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m341.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m341.$1.log; }
run before1
git stash pop -q
run after1
git stash -q
run before2
git stash pop -q
run after2
touch /tmp/m341.done
