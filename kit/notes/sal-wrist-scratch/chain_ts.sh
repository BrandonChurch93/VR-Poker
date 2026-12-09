# The talk's scratch (mend_steptalk.py laid, uncommitted, on tmp/talkstep): bones on three seeds and both tiers, then bare reads turn about, film, seed 2.
cd /home/user/workspace/VR-Poker
E="FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men"
cp /tmp/zz/zz.bones.test.ts tests/zz.bones.test.ts
for T in film rough; do env $E SEEDS=2,1987,3 TIER=$T LABEL=ts npx vitest run --project unit tests/zz.bones > /tmp/zz/ts.bones.$T.log 2>&1; echo "EXIT=$?" >> /tmp/zz/ts.bones.$T.log; done
rm -f tests/zz.bones.test.ts
touch /tmp/zz/ts.bones.done
cp /tmp/zz/zz.pot.test.ts tests/zz.pot.test.ts
run() { env $E ACT="shuffle (cut in)" TIERS=film SEED=2 AT=57487 END=58600 npx vitest run --project unit tests/zz.pot > /tmp/zz/ts.pot.$1.log 2>&1; echo "EXIT=$?" >> /tmp/zz/ts.pot.$1.log; }
for i in 1 2 3; do
  run after$i
  git stash -q
  run before$i
  git stash pop -q
done
rm -f tests/zz.pot.test.ts
touch /tmp/zz/ts.chain.done
