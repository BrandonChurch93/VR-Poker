# The heights-list scratch (mend_heights.py) laid over e766ee68, uncommitted, timed turn about (B4156 (4)).
# The tree comes in with the scratch laid on sip.ts; it leaves with it laid. $1 = film | rough.
cd /home/user/workspace/VR-Poker
T=$1
run() { ACT="pull in the pot" TIERS=$T SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m362.$T.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m362.$T.$1.log; }
git stash -q
run before1
git stash pop -q
run after1
git stash -q
run before2
git stash pop -q
run after2
touch /tmp/m362.$T.done
