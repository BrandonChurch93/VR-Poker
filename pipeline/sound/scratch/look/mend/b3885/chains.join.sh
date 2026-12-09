# The read on the joiner's pushed tip 6189dcc7, detached, nothing committed, nothing pushed: his tree as it
# stands, then with the list of files of the dry merge with the sound's b45517e2 (his 763 items and D2.r02) laid
# in for the one run and put back. Then the sound's own branch is checked out again.
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
S=/tmp/look/mend/b3885
J=6189dcc729475ea2d1216fefb7b10e18e972128c
rm -f $S/join.done
test -z "$(pgrep -x git)" || { echo "git runs"; exit 3; }
test -z "$(git status --short)" || { echo "tree not clean"; exit 3; }
git -c gc.auto=0 checkout -q --detach $J || { echo "checkout failed"; exit 4; }
echo "on $(git rev-parse HEAD)"
cp $S/chains.join.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$S/join.before.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $S/join.before.log 2>&1; echo "before: vitest exit $?"
cp $S/manifest.merged.json public/audio/manifest.json
CHAINS_OUT=$S/join.after.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $S/join.after.log 2>&1; echo "after: vitest exit $?"
git checkout -q -- public/audio/manifest.json
rm -f tests/zz.chains.scratch.test.ts
echo "join tree: $(git status --short | wc -l) lines"
git -c gc.auto=0 checkout -q agent/pipeline-sound
echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD); tree: $(git status --short | wc -l) lines"
grep -h "MEASURED street" $S/join.before.log | sed 's/^/BEFORE /'
grep -h "MEASURED street" $S/join.after.log | sed 's/^/AFTER  /'
date > $S/join.done
