#!/bin/bash
# SCRATCH s1.sh (B5300 (4)(b)): the head's commit 708fd2123 (the line's tip 4e2fcf666 + Donnie's head pair before the mouth) with the mouth's 23 source and row files as b218fa995 holds them, by a temp index.
# No made file yet: the tool runs on this tree. Scratch commit, named to no one.
set -e; cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ]; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ]
T=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; X=b218fa99526b99bd26d11124823bbf32d96976d5
export GIT_INDEX_FILE=/tmp/s95/idx.s1; rm -f $GIT_INDEX_FILE; git read-tree $T
while read f; do e=$(git ls-tree $X -- "$f"); [ -n "$e" ]; m=$(echo "$e" | cut -d' ' -f1); h=$(echo "$e" | cut -d' ' -f3 | cut -f1); git update-index --add --cacheinfo $m,$h,"$f"; done < /tmp/s93/paths.src.txt
TR=$(git write-tree); unset GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
C=$(printf 'SCRATCH for B5300 (4)(b): 708fd2123 with the mouth source and rows alone, before the tool runs\n\n23 files as b218fa995 holds them. No made file. A read, not a build.\nNamed to no one, not offered.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $TR -p $T)
echo $C > /tmp/s95/s1.commit; echo "approved OK $n; S1 $C; files changed against 708fd2123: $(git diff --no-renames --name-only $T $C | wc -l)"
