cd /home/user/workspace/VR-Poker
F="src/scenes/sal/built/man.ts src/scenes/sal/built/sip.ts"
run() { ACT="pull in the pot" TIERS=rough SEED=2 AT=57487 END=58600 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.pot > /tmp/m345.$1.log 2>&1; echo "EXIT=$?" >> /tmp/m345.$1.log; }
git checkout -q d64aaedc -- $F; run before1
git checkout -q e766ee68 -- $F; run after1
git checkout -q d64aaedc -- $F; run before2
git checkout -q e766ee68 -- $F; run after2
touch /tmp/m345.done
