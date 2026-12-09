#!/bin/sh
# SCRATCH, never pushed (B3599, B3958 (2)): the merge of the sound's tip b45517e2 on the joiner's pushed 6189dcc7,
# made in the working tree and taken away again; his tests/talk.siren kept whole with the sound's row laid in.
set -u
cd /home/user/workspace/VR-Poker || exit 9
D=/tmp/look/mend/b3885; J=6189dcc729475ea2d1216fefb7b10e18e972128c; S=b45517e2645056c6dcbe8d7092722a914c537b16
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
back() { git -c gc.auto=0 checkout -q agent/pipeline-sound; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD); tree: $(git status --porcelain | wc -l) lines"; touch $D/merge.done; }
[ -z "$(git status --porcelain)" ] || { echo "tree not clean, nothing done"; touch $D/merge.done; exit 1; }
git -c gc.auto=0 checkout -q --detach $J || { echo "checkout failed"; touch $D/merge.done; exit 1; }
echo "on $(git rev-parse HEAD)"
git -c gc.auto=0 merge --no-commit --no-ff $S > $D/merge.log 2>&1; echo "merge exit $?"
git diff --name-only --diff-filter=U > $D/merge.conflicts; echo "conflicts: $(tr '\n' ' ' < $D/merge.conflicts)"
for f in kit/CLOCK.json kit/PROGRESS.md; do git checkout --ours -- $f && git add $f; done
for f in pipeline/faces/records/bake.json public/faces/index.json src/sound/PLAYED.md src/sound/player.ts; do git checkout --theirs -- $f && git add $f; done
git checkout --ours -- tests/talk.siren.test.ts && python3 $D/layrow.py && git add tests/talk.siren.test.ts
cp tests/talk.siren.test.ts $D/talk.siren.merge.ts.txt
LEFT=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
if [ -n "$LEFT" ]; then echo "unmerged left: $LEFT; merge taken away, nothing read"; git merge --abort; back; exit 1; fi
echo "merged tree (git write-tree): $(git write-tree)"
cmp -s public/audio/manifest.json $D/manifest.merged.json && echo "the merge's list of files = manifest.merged.json, byte for byte" || echo "the merge's list of files DIFFERS from manifest.merged.json"
cp $D/chains.join.scratch.ts.txt tests/zz.chains.scratch.test.ts
CHAINS_OUT=$D/join.merge.json npx vitest run --project unit tests/zz.chains.scratch.test.ts > $D/join.merge.log 2>&1; echo "chains: vitest exit $?"
rm -f tests/zz.chains.scratch.test.ts
npx vitest run --project unit tests/talk.siren.test.ts > $D/siren.merge.log 2>&1; echo "tests/talk.siren on the merge: vitest exit $?"
npx vitest run --project unit tests/men.rowswhole.test.ts > $D/rowswhole.merge.log 2>&1; echo "tests/men.rowswhole on the merge: vitest exit $?"
npx tsc --noEmit -p . > $D/tsc.merge.log 2>&1; echo "tsc on the merge: exit $?"
echo "merge tree before it is taken away: $(git status --porcelain | grep -c '^??') untracked"
git merge --abort; echo "merge --abort exit $?"
back
grep -h "^MEASURED street\|MEASURED street" $D/join.merge.log | sed 's/^.*MEASURED street/MERGE  MEASURED street/'
