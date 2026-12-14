#!/bin/bash
# paper2.sh <append-file> <subject> [extra-src:dest-path ...]: as paper.sh, but the paper goes to kit/notes/table-payhold.b7873.md (B7882 1); the old file is not written; no file is removed (the index file is overwritten by read-tree).
cd /home/user/wt || exit 9
B=scratch/payhold0743; F=kit/notes/table-payhold.b7873.md; W=/dev/shm/b7798; ap=$1; subj=$2; shift 2
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
old=$(git rev-parse $B)
( export GIT_INDEX_FILE=$W/p2.idx; git read-tree $old
  if git cat-file -e $old:$F 2>/dev/null; then git show $old:$F > $W/p2.paper.md; else echo "# The table's papers from 45.535 on (B7882 1). The file before this one, kit/notes/table-payhold.b6759.md, stays as it lies and is not written again; the last entry it holds is 45.534 (commit 687a5201e0bdee86c0e8fad53df01af2853b8641)." > $W/p2.paper.md; fi
  cat "$ap" >> $W/p2.paper.md
  git update-index --add --cacheinfo 100644,$(git hash-object -w $W/p2.paper.md),$F
  for x in "$@"; do git update-index --add --cacheinfo 100644,$(git hash-object -w "${x%%:*}"),"${x#*:}"; done
  git write-tree > $W/p2.tree )
c=$(git commit-tree $(cat $W/p2.tree) -p $old -m "$subj" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")
ok=$( [ -z "$(git diff --name-only $old $c -- references/approved)" ] && [ -z "$(git status --short references/approved)" ] && (cd references/approved && sha256sum -c MANIFEST.sha256 2>/dev/null | grep -c ': OK$') )
if [ "$ok" != 15 ]; then echo "approved check not 15: $ok; nothing moved"; exit 1; fi
git update-ref refs/heads/$B $c $old && git push -q origin $c:refs/heads/agent/blender-table-trial-payhold0743 </dev/null
echo "tip $c; changed: $(git diff --name-only $old $c | tr '\n' ' '); approved $ok; worktree HEAD $(git rev-parse HEAD | cut -c1-8) status $(git status --short | wc -l)"
