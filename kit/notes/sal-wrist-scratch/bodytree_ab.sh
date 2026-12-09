# The body's own tree builds a draw, before and after the wrist-tree scratch (mend_wristtree.py), film then rough.
cd /home/user/workspace/VR-Poker
run() { SEED=2 TIER=$2 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.bodytree > /tmp/m367.$1.$2.log 2>&1; echo "EXIT=$?" >> /tmp/m367.$1.$2.log; }
run before film
python3 /tmp/zz/mend_wristtree.py > /dev/null
run after film
git checkout -q -- src/scenes/sal/built/wrist.ts
touch /tmp/m367.done
