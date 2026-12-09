# The mix-tree trial (mend_mixtree.py) laid on man.ts, uncommitted: bare reads turn about, film, seed 2.
cd /home/user/workspace/VR-Poker
cp /tmp/zz/zz.pot.test.ts tests/zz.pot.test.ts
run() { ACT="shuffle (cut in)" TIERS=film SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m382.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m382.$1.log; }
run after1
git stash -q
run before1
git stash pop -q
run after2
git stash -q
run before2
git stash pop -q
run after3
git stash -q
run before3
git stash pop -q
rm -f tests/zz.pot.test.ts
touch /tmp/m382.done
