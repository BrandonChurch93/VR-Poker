# The wrist-tree scratch (mend_wristtree.py) laid on wrist.ts, uncommitted: bare reads turn about, film.
cd /home/user/workspace/VR-Poker
run() { ACT="shuffle (cut in)" TIERS=film SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m366.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m366.$1.log; }
run after1
git stash -q
run before1
git stash pop -q
run after2
git stash -q
run before2
git stash pop -q
touch /tmp/m366.done
