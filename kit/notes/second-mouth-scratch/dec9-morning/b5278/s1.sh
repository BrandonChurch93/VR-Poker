#!/bin/bash
# SCRATCH s1.sh (B5278 (3)): the line's tip T + the mouth's 23 source and row files as the three-way carry X gives them (base ce45fe8e2, theirs 0bf71b8cf), by a temp index.
# No made file yet: the tool runs on this tree. Scratch commit, named to no one.
set -e; cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ]; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ]
T=$1; X=2f7b4f1157a000b60862ea7c3a5779686dc97f61
export GIT_INDEX_FILE=/tmp/s93/idx.s1; rm -f $GIT_INDEX_FILE; git read-tree $T
while read f; do e=$(git ls-tree $X -- "$f"); [ -n "$e" ]; m=$(echo "$e" | cut -d' ' -f1); h=$(echo "$e" | cut -d' ' -f3 | cut -f1); git update-index --add --cacheinfo $m,$h,"$f"; done < /tmp/s93/paths.src.txt
TR=$(git write-tree); unset GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
C=$(printf 'SCRATCH for B5278 (3): the line tip %s with the mouth source and rows alone, before the tool runs\n\n23 files as the three-way carry of 0bf71b8cf onto the tip gives them (base ce45fe8e2). No made file.\nNamed to no one, not offered.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "${T:0:9}" | git commit-tree $TR -p $T)
echo $C > /tmp/s93/s1.commit; echo "approved OK $n; S1 $C; files changed against the tip: $(git diff --no-renames --name-only $T $C | wc -l)"
