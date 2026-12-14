#!/bin/bash
# B7812 (3): ONE commit with no parent of the folder dist as it stands, ONE push to agent/page-built-07307998c.
# Store and index in /dev/shm; the work tree is dist; nothing in dist is changed (sha256 of every file before and after).
set -u
W=/dev/shm/b7812; D=/home/user/workspace/VR-Poker/dist; R=/home/user/workspace/VR-Poker/.git
BR=agent/page-built-07307998c; URL=https://github.com/BrandonChurch93/VR-Poker
free=$(df -m / | awk 'NR==2{print $4}'); [ "$free" -ge 1640 ] || { echo "STOP: / free $free MB, under 1640; nothing made"; exit 9; }
[ -e "$W" ] && { echo "STOP: $W is there already"; exit 8; }
mkdir -p $W
( cd $D && find . -type f -print0 | sort -z | xargs -0 sha256sum ) > $W/before.sha
echo "files before: $(wc -l < $W/before.sha)"
t0=$(date +%s.%N)
git init -q --bare $W/store.git
git --git-dir=$W/store.git config core.bare false
git --git-dir=$W/store.git config gc.auto 0
echo $R/objects > $W/store.git/objects/info/alternates
export GIT_DIR=$W/store.git GIT_WORK_TREE=$D GIT_INDEX_FILE=$W/index
git -c core.autocrlf=false -c core.excludesFile=/dev/null add -A || { echo "STOP: add failed"; exit 7; }
t1=$(date +%s.%N)
n=$(git ls-files | wc -l); echo "index entries: $n"
[ "$n" = 3915 ] || { echo "STOP: $n entries, not 3915; no commit made"; exit 6; }
tree=$(git write-tree); echo "tree: $tree"
cat > $W/msg <<'MSG'
Built public-page folder from 07307998c (B7812 (3))

The folder dist as `npm run build` made it from commit
07307998cb2eca1b0b812caa47e09c7a6c1c002a with no changes,
Dec 12, 2026, 6:33:38 to 6:34:13 AM MT (the stamp's "made": Dec 12, 2026, 6:34 AM MT).
sha256 of index.html: 20930ce12761110fbe392fa4b29fc5f854871fb874e33cc7de5814bb7e5066c8
3,915 files, 283.06 MB. No parent. The folder's own content at the branch's root. Not main.

Co-authored-by: Perplexity <noreply@perplexity.ai>
MSG
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
commit=$(git commit-tree $tree -F $W/msg); echo "commit: $commit"
echo "parents: $(git cat-file -p $commit | grep -c '^parent ' || true)"
echo "trailers: $(git cat-file -p $commit | grep -c 'Co-authored-by' || true)"
echo "new loose objects in the store: $(find $W/store.git/objects -type f ! -path '*/info/*' ! -path '*/pack/*' | wc -l), $(du -sm $W/store.git | cut -f1) MB"
t2=$(date +%s.%N)
git push --progress $URL $commit:refs/heads/$BR > $W/push.log 2>&1; rc=$?
t3=$(date +%s.%N)
echo "push exit: $rc"
tr '\r' '\n' < $W/push.log | grep -E "Writing objects: 100%|Total|new branch|error|rejected|fatal" | cut -c1-200
( cd $D && find . -type f -print0 | sort -z | xargs -0 sha256sum ) > $W/after.sha
cmp -s $W/before.sha $W/after.sha && echo "dist: the same bytes before and after, $(wc -l < $W/after.sha) files" || echo "DIST DIFFERS"
echo "seconds: add $(echo "$t1 - $t0" | bc), tree and commit $(echo "$t2 - $t1" | bc), push $(echo "$t3 - $t2" | bc)"
echo "$commit" > $W/commit; echo "$tree" > $W/tree
exit $rc
