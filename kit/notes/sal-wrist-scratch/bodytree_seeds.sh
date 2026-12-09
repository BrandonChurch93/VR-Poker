# The body's tree built by itself: the three seeds on the mended tree (HEAD) and on the unmended (wrist.ts of the row's commit), film.
cd /home/user/workspace/VR-Poker
cp /tmp/zz/zz.bodytree.test.ts tests/
run() { SEED=$2 TIER=film FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.bodytree > /tmp/m371.$1.$2.log 2>&1; echo "EXIT=$?" >> /tmp/m371.$1.$2.log; }
run after 1987
run after 3
git checkout -q f2cd33c9 -- src/scenes/sal/built/wrist.ts
run before 2
run before 1987
run before 3
git checkout -q HEAD -- src/scenes/sal/built/wrist.ts
rm -f tests/zz.bodytree.test.ts
touch /tmp/m371.done
