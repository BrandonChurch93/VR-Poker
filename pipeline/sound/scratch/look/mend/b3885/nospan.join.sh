#!/bin/sh
# SCRATCH, never pushed (B3599, B3998): c4161835a merged on 6189dcc7, the merged list of files laid in, one read, taken away.
set -u
cd /home/user/workspace/VR-Poker || exit 9
D=/tmp/look/mend/b3885; J=6189dcc729475ea2d1216fefb7b10e18e972128c; ST=c4161835a9e265361e504f71fe9b73e75a3a0fb9
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
back() { git -c gc.auto=0 checkout -q agent/pipeline-sound; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD); tree: $(git status --porcelain | wc -l) lines"; touch $D/nospan.done; }
[ -z "$(git status --porcelain)" ] || { echo "tree not clean, nothing done"; touch $D/nospan.done; exit 1; }
git -c gc.auto=0 checkout -q --detach $J || { echo "checkout failed"; touch $D/nospan.done; exit 1; }
git -c gc.auto=0 merge --no-commit --no-ff $ST > $D/nospan.merge.log 2>&1; echo "merge exit $?; tree $(git write-tree)"
cp $D/manifest.merged.json public/audio/manifest.json
cp $D/chains.nospan.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$D/nospan.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/nospan.log 2>&1; echo "vitest exit $?"
rm -f tests/zz.chains.scratch.test.ts
git checkout -- public/audio/manifest.json; git merge --abort; echo "merge --abort exit $?"
back
grep -h "MEASURED no span" $D/nospan.log | sed "s/^.*MEASURED /MEASURED /"
