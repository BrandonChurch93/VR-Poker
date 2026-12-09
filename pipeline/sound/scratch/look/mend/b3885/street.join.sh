#!/bin/sh
# SCRATCH, never pushed (B3599, B3963 (4)): the street's c4161835a merged on the joiner's pushed 6189dcc7 in the
# working tree, read with his list of files and then with the merged list (his 763 + the row D2.r02), taken away.
set -u
cd /home/user/workspace/VR-Poker || exit 9
D=/tmp/look/mend/b3885; J=6189dcc729475ea2d1216fefb7b10e18e972128c; ST=c4161835a9e265361e504f71fe9b73e75a3a0fb9
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
back() { git -c gc.auto=0 checkout -q agent/pipeline-sound; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD); tree: $(git status --porcelain | wc -l) lines"; touch $D/street.done; }
[ -z "$(git status --porcelain)" ] || { echo "tree not clean, nothing done"; touch $D/street.done; exit 1; }
git -c gc.auto=0 checkout -q --detach $J || { echo "checkout failed"; touch $D/street.done; exit 1; }
echo "on $(git rev-parse HEAD)"
git -c gc.auto=0 merge --no-commit --no-ff $ST > $D/street.merge.log 2>&1; echo "merge exit $?"
LEFT=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
if [ -n "$LEFT" ]; then echo "unmerged: $LEFT; merge taken away, nothing read"; git merge --abort; back; exit 1; fi
echo "merged tree (git write-tree): $(git write-tree)"
cmp -s public/audio/manifest.json $D/manifest.join.json && echo "before: the list of files is the join's own" || echo "before: the list of files is NOT manifest.join.json"
cp $D/chains.street.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$D/street.before.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/street.before.log 2>&1; echo "before: vitest exit $?"
cp $D/manifest.merged.json public/audio/manifest.json
CHAINS_OUT=$D/street.after.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/street.after.log 2>&1; echo "after: vitest exit $?"
rm -f tests/zz.chains.scratch.test.ts
npx vitest run --project unit tests/room.street.nights.test.ts > $D/street.nights.after.log 2>&1; echo "tests/room.street.nights with the merged list: vitest exit $?"
git checkout -- public/audio/manifest.json; echo "list of files put back: exit $?"
echo "merge tree before it is taken away: $(git status --porcelain | grep -c '^??') untracked"
git merge --abort; echo "merge --abort exit $?"
back
for n in before after; do grep -h "MEASURED street\|MEASURED the pin" $D/street.$n.log | sed "s/^.*MEASURED /$n MEASURED /"; done
