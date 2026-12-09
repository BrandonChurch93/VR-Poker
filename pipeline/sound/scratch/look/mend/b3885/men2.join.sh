#!/bin/sh
# SCRATCH, never pushed (B3599, B3998): the joiner's 6189dcc7 with the merged list of files, seed 1987, read without
# and with the two src files of the men's f81fe18e (his patch file applied to 6189dcc7's own blobs: 605d0620, 1f6a213e).
set -u
cd /home/user/workspace/VR-Poker || exit 9
D=/tmp/look/mend/b3885; J=6189dcc729475ea2d1216fefb7b10e18e972128c
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
back() { git -c gc.auto=0 checkout -q agent/pipeline-sound; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD); tree: $(git status --porcelain | wc -l) lines"; touch $D/men2.done; }
[ -z "$(git status --porcelain)" ] || { echo "tree not clean, nothing done"; touch $D/men2.done; exit 1; }
git -c gc.auto=0 checkout -q --detach $J || { echo "checkout failed"; touch $D/men2.done; exit 1; }
echo "on $(git rev-parse HEAD)"
cp $D/manifest.merged.json public/audio/manifest.json
cp $D/chains.men.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$D/men2.without.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/men2.without.log 2>&1; echo "without: vitest exit $?"
cp $D/patchcheck/src/scenes/sal/puppet/system.ts src/scenes/sal/puppet/system.ts; cp $D/patchcheck/src/scenes/vince/parts.ts src/scenes/vince/parts.ts
echo "the two files as laid: $(git hash-object src/scenes/sal/puppet/system.ts src/scenes/vince/parts.ts | tr '\n' ' ')"
CHAINS_OUT=$D/men2.with.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/men2.with.log 2>&1; echo "with: vitest exit $?"
rm -f tests/zz.chains.scratch.test.ts
git checkout -- public/audio/manifest.json src/scenes/sal/puppet/system.ts src/scenes/vince/parts.ts; echo "put back: exit $?"
back
for n in without with; do grep -h "MEASURED seed" $D/men2.$n.log | sed "s/^.*MEASURED /$n MEASURED /"; done
