# $1 = label. Copies the scratch count into tests/, reads film seed 2, removes it. The tree is not otherwise touched.
cd /home/user/workspace/VR-Poker
cp /tmp/zz/zz.mantree.test.ts tests/zz.mantree.test.ts
SEED=${SEED:-2} TIER=${TIER:-film} FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.mantree > /tmp/zz/mantree.$1.log 2>&1; echo "EXIT=$?" >> /tmp/zz/mantree.$1.log
rm -f tests/zz.mantree.test.ts
touch /tmp/zz/mantree.$1.done
