# Bones of the body on three seeds and both tiers with the mix-tree trial (mend_mixtree.py) laid, uncommitted.
cd /home/user/workspace/VR-Poker
cp /tmp/zz/zz.bones.test.ts tests/zz.bones.test.ts
for T in film rough; do SEEDS=2,1987,3 TIER=$T LABEL=mx7 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.bones > /tmp/m381.$T.log 2>&1; echo "EXIT=$?" >> /tmp/m381.$T.log; done
rm -f tests/zz.bones.test.ts
touch /tmp/m381.done
