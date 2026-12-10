#!/bin/bash
# SCRATCH push_sheet.sh <name> <png> <msg file>: one commit, one file sheets/mouth_builder_second/<name>.png on the remote tip of sheets/mouth_builder_second; pushed without force.
set -e; N=$1; PNG=$2; MSG=$3; cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ] || { echo "approved differs"; exit 1; }
[ "$(cd references/approved && sha256sum -c MANIFEST.sha256 | rg -c ': OK$')" = 15 ] || { echo "approved not 15 OK"; exit 1; }
P=$(git ls-remote origin refs/heads/sheets/mouth_builder_second | cut -f1); git cat-file -e $P
export GIT_INDEX_FILE=/tmp/s104/sheet/idx.$N; rm -f $GIT_INDEX_FILE; git read-tree $P
git update-index --add --cacheinfo 100644,$(git hash-object -w $PNG),sheets/mouth_builder_second/$N.png; T=$(git write-tree); unset GIT_INDEX_FILE
A="Brandon Church"; E="200545962+BrandonChurch93@users.noreply.github.com"
C=$(GIT_AUTHOR_NAME="$A" GIT_AUTHOR_EMAIL="$E" GIT_COMMITTER_NAME="$A" GIT_COMMITTER_EMAIL="$E" git commit-tree $T -p $P -F $MSG)
[ "$(git diff-tree --no-commit-id --name-status -r $C)" = "A	sheets/mouth_builder_second/$N.png" ] || { echo "not one file"; git diff-tree --no-commit-id --name-status -r $C; exit 1; }
[ "$(git log -1 --format=%B $C | rg -c 'Co-authored-by: Perplexity <noreply@perplexity.ai>')" = 1 ] || { echo trailer; exit 1; }
git push origin $C:refs/heads/sheets/mouth_builder_second 2>&1 | tail -1
echo "commit $C parent $P remote $(git ls-remote origin refs/heads/sheets/mouth_builder_second | cut -f1) blob sha256 $(git cat-file -p $C:sheets/mouth_builder_second/$N.png | sha256sum | cut -c1-64) $(TZ=America/Boise date '+%-I:%M:%S %p')"
