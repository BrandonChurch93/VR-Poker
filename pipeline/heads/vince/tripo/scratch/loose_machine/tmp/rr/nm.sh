#!/usr/bin/env bash
# nm.sh: the naming's rows for the joiner: 8d789e90 merged onto the upper line's top 184bca6e (the eight add/add and content conflicts all lie in the head builder's own files: his side taken), tsc, then the three files each alone.
cd /tmp/vh/join; L=/tmp/vh/rr/nm; mkdir -p $L; rm -f $L/*
git status --porcelain | grep -v node_modules > $L/before
git checkout -q --detach 184bca6e397aaba74026791098ef94550a59b1a3 > $L/co.log 2>&1 || { echo "checkout failed" > $L/done; exit 1; }
git merge --no-commit --no-ff 8d789e904f1153b9df54069fcd0aebbc030cafda > $L/merge.log 2>&1
git diff --name-only --diff-filter=U > $L/conflicts.txt
for f in $(cat $L/conflicts.txt); do git checkout --theirs -- "$f" && git add -- "$f"; done
git diff --name-only --diff-filter=U > $L/conflicts_left.txt
git write-tree > $L/tree 2>&1
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb tests/faces.head.vince.test.ts > $L/blobs
s=$(date +%s); npx tsc --noEmit -p . > $L/tsc.log 2>&1; echo "tsc exit $? lines $(wc -l < $L/tsc.log) seconds $(( $(date +%s) - s ))" > $L/result
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  s=$(date +%s); NO_COLOR=1 npx vitest run --project unit $f > $L/$(basename $f).log 2>&1; echo "$f exit $? seconds $(( $(date +%s) - s )) | $(grep -E 'Tests |Test Files |Duration' $L/$(basename $f).log | tr -s ' ' | tr '\n' ' ')" >> $L/result
done
touch $L/done
