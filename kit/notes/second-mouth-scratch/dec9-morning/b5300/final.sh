#!/bin/bash
# SCRATCH final.sh (B5300 (4)(b)): one scratch commit over 708fd2123: S1's 23 files + the made files of /tmp/s95/made, by a temp index; pushed without force to scratch/mouth_builder_second-b5300-read.
set -e; cd /home/user/workspace/vr-poker; T=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; S1=$(cat /tmp/s95/s1.commit)
[ "$(git rev-parse $S1^)" = "$T" ]
[ -z "$(git status --short references/approved)" ]; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ]
export GIT_INDEX_FILE=/tmp/s95/idx.final; rm -f $GIT_INDEX_FILE; git read-tree $S1
for f in $(cd /tmp/s95/made && find . -type f | sed 's|^\./||'); do [ $(stat -c %s /tmp/s95/made/$f) -lt 52428800 ]; h=$(git hash-object -w /tmp/s95/made/$f); git update-index --cacheinfo 100644,$h,$f; done
TR=$(git write-tree); unset GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
C=$(git commit-tree $TR -p $T -F /tmp/s95/msg.txt)
[ "$(git diff --no-renames --name-only $T $C | rg -c '^(references/approved|pipeline/look|pipeline/heads|kit/notes)/' || true)" = "" ]
[ "$(git log -1 --format=%B $C | rg -c '^Co-authored-by: Perplexity <noreply@perplexity.ai>$')" = 1 ]
echo $C > /tmp/s95/final.commit; echo "approved OK $n; commit $C parent $(git rev-parse $C^) files $(git diff --no-renames --name-only $T $C | wc -l); author $(git log -1 --format='%an <%ae>' $C)"
git push origin $C:refs/heads/scratch/mouth_builder_second-b5300-read 2>&1 | tail -1
