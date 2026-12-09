cd /home/user/workspace/VR-Poker
for T in film rough; do SEEDS=2,1987,3 TIER=$T LABEL=wt6 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.bones > /tmp/m370.$T.log 2>&1; echo "EXIT=$?" >> /tmp/m370.$T.log; done
rm -f tests/zz.bones.test.ts
touch /tmp/m370.done
