#!/bin/bash
# SCRATCH scratch_commit.sh "<subject>" <scratch branch> <parent if the branch is new> <src>=<path in the repository> ... (B6035 (5)): one commit over the tip of
# a scratch branch of mine (or over <parent> when the branch does not stand yet) by a temp index; approved checks first; author and one trailer; no force.
cd /home/user/workspace/vr-poker || exit 1
[ -z "$(git status --short references/approved)" ] || { echo "approved status not empty"; exit 1; }
n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved OK $n"; exit 1; }
S="$1"; B="$2"; P0="$3"; shift 3; case "$B" in scratch/mouth_builder_second-*) ;; *) echo "not a scratch branch of mine"; exit 1;; esac
P=$(timeout 60 git ls-remote origin refs/heads/$B | cut -f1); [ -n "$P" ] || P=$P0; [ -n "$P" ] || exit 1
export GIT_INDEX_FILE=/tmp/l33/scratch.index; rm -f $GIT_INDEX_FILE; timeout 120 git read-tree $P || exit 1
for kv in "$@"; do s=${kv%%=*}; d=${kv#*=}; case "$d" in references/*) echo "not under references"; exit 1;; esac; h=$(git hash-object -w "$s") || exit 1; git update-index --add --cacheinfo 100644,$h,$d || exit 1; done
T=$(git write-tree) || exit 1
C=$(printf '%s\n\nScratch alone (B6035 (5)). Named to no one, never offered, in no merge. No sheet key, nothing that tells a lot, no picture.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$S" | GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $T -p $P) || exit 1
unset GIT_INDEX_FILE
echo "approved OK $n; parent $P; commit $C; changed: $(git diff-tree --no-commit-id --name-status -r $P $C | tr '\n\t' '; ')"
timeout 120 git push origin $C:refs/heads/$B 2>&1 | tail -2; ls .git/objects/pack/tmp_pack* 2>/dev/null | head -2
echo "$C $(TZ=America/Boise date '+%-I:%M:%S %p')"
