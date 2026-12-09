#!/bin/bash
# SCRATCH push_tools.sh "<subject>" <src>=<dst under dec9-morning> ... : one commit over the tip of scratch/mouth_builder_second-tools by a temp index; no force; approved checks first.
cd /home/user/workspace/vr-poker || exit 1
[ -z "$(git status --short references/approved)" ] || { echo "approved status not empty"; exit 1; }
n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved OK $n"; exit 1; }
B=scratch/mouth_builder_second-tools; P=$(timeout 60 git ls-remote origin refs/heads/$B | cut -f1); [ -n "$P" ] || exit 1
S="$1"; shift; export GIT_INDEX_FILE=/tmp/g1/tools.index; rm -f $GIT_INDEX_FILE; timeout 120 git read-tree $P || exit 1
for kv in "$@"; do s=${kv%%=*}; d=${kv#*=}; h=$(git hash-object -w "$s") || exit 1; m=100644; [ -x "$s" ] && case "$s" in *.sh) m=100755;; esac; git update-index --add --cacheinfo $m,$h,kit/notes/second-mouth-scratch/dec9-morning/$d || exit 1; done
T=$(git write-tree) || exit 1
C=$(printf '%s\n\nNamed to no one, never offered. No sheet key, nothing that tells a lot, no picture.\nUnder kit/notes/second-mouth-scratch/dec9-morning alone.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$S" | GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $T -p $P) || exit 1
unset GIT_INDEX_FILE
echo "approved OK $n; parent $P; commit $C; changed: $(git diff-tree --no-commit-id --name-status -r $P $C | wc -l)"
timeout 120 git push origin $C:refs/heads/$B 2>&1 | tail -2; ls .git/objects/pack/tmp_pack* 2>/dev/null | head -2
echo "$C $(TZ=America/Boise date '+%-I:%M:%S %p')"
