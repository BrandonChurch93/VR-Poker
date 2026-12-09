#!/bin/bash
# SCRATCH final.sh <tip> (B5278 (3)): one commit over the line's tip: S1's 23 files + the 6 made files of /tmp/s93/made, by a temp index; pushed without force to agent/mouth-second-fit-files.
set -e; cd /home/user/workspace/vr-poker; T=$1; S1=$(cat /tmp/s93/s1.commit)
[ "$(git rev-parse $S1^)" = "$T" ]
[ -z "$(git status --short references/approved)" ]; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ]
export GIT_INDEX_FILE=/tmp/s93/idx.final; rm -f $GIT_INDEX_FILE; git read-tree $S1
for f in $(cd /tmp/s93/made && find . -type f | sed 's|^\./||'); do [ $(stat -c %s /tmp/s93/made/$f) -lt 52428800 ]; h=$(git hash-object -w /tmp/s93/made/$f); git update-index --cacheinfo 100644,$h,$f; done
TR=$(git write-tree); unset GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
C=$(git commit-tree $TR -p $T -F /tmp/s93/msg.txt)
[ "$(git diff --no-renames --name-only $T $C | wc -l)" = 29 ]
[ "$(git diff --no-renames --name-only $T $C | rg -c '^(references/approved|pipeline/look|pipeline/heads|kit/notes)/' || true)" = "" ]
[ "$(git log -1 --format=%B $C | rg -c '^Co-authored-by: Perplexity <noreply@perplexity.ai>$')" = 1 ]
echo $C > /tmp/s93/final.commit; echo "approved OK $n; commit $C parent $(git rev-parse $C^) files 29; author $(git log -1 --format='%an <%ae>' $C)"
