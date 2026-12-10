#!/bin/bash
# SCRATCH t2_commit.sh <message file> <parent> <src>=<path in the tree> ... : one commit over <parent> by a temp index, pushed without force to scratch/mouth_builder_second-td2. Approved checks first.
cd /home/user/workspace/vr-poker || exit 1
[ -z "$(git status --short references/approved)" ] || { echo "approved status not empty"; exit 1; }
n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved OK $n"; exit 1; }
B=scratch/mouth_builder_second-td2; MSG=$1; P=$2; shift 2
[ "$(grep -c '^Co-authored-by: Perplexity <noreply@perplexity.ai>$' $MSG)" = 1 ] || { echo "trailer count"; exit 1; }
[ "$(grep -icwE 'fixed|verified|clean|good' $MSG)" = 0 ] || { echo "a banned word"; exit 1; }
export GIT_INDEX_FILE=/tmp/t2d/td2.index; rm -f $GIT_INDEX_FILE; GIT_NO_LAZY_FETCH=1 timeout 120 git read-tree $P || exit 1
for kv in "$@"; do s=${kv%%=*}; d=${kv#*=}; [ "$(stat -c %s "$s")" -lt 50000000 ] || exit 1; h=$(git hash-object -w "$s") || exit 1; m=$(GIT_NO_LAZY_FETCH=1 git ls-tree $P -- "$d" | cut -c1-6); [ -n "$m" ] || { echo "not in the parent: $d"; exit 1; }; git update-index --add --cacheinfo $m,$h,$d || exit 1; done
T=$(git write-tree) || exit 1
C=$(GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $T -p $P < $MSG) || exit 1
unset GIT_INDEX_FILE
echo "approved OK $n; parent $P; commit $C"; GIT_NO_LAZY_FETCH=1 git diff-tree --no-commit-id --name-status -r $P $C
timeout 300 git push origin $C:refs/heads/$B 2>&1 | tail -2
echo "$C $(TZ=America/Boise date '+%-I:%M:%S %p')"
