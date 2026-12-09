# Two reads of the scratch test: the tree as it stands, then with the list of files of 557bb133 (before the
# row D2.r02 shipped) laid in its place for the one run and put back. Nothing is committed.
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
S=/tmp/look/mend/b3885
test -z "$(git status --short)" || { echo "tree not clean"; exit 3; }
cp $S/chains.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$S/chains.now.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $S/chains.now.log 2>&1; echo "now: vitest exit $?"
git --no-pager show 557bb133f71af7a88e340949a0fe0f434923e873:public/audio/manifest.json > public/audio/manifest.json
CHAINS_OUT=$S/chains.before.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $S/chains.before.log 2>&1; echo "before: vitest exit $?"
git checkout -q -- public/audio/manifest.json
rm -f tests/zz.chains.scratch.test.ts
git status --short | head -5; echo "tree: $(git status --short | wc -l) lines"
grep -h "MEASURED seed" $S/chains.now.log | sed 's/^/NOW    /'
grep -h "MEASURED seed" $S/chains.before.log | sed 's/^/BEFORE /'
