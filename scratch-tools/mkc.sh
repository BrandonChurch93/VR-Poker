#!/bin/bash
# usage: mkc.sh <parent> <msgfile> <path> <file> [<path> <file> ...]  -> prints the new commit (made without a tree)
set -e
cd /home/user/workspace/VR-Poker
P=$1; MSG=$2; shift 2
[ -z "$(git status --short references/approved)" ] || { echo "approved touched"; exit 1; }
[ "$(cd references/approved && sha256sum -c MANIFEST.sha256 | grep -c OK)" = "15" ] || { echo "approved not 15 OK"; exit 1; }
export GIT_INDEX_FILE=/tmp/scratch/idx.$$
git read-tree $P
while [ $# -gt 0 ]; do
  B=$(git hash-object -w "$2"); M=$(git ls-tree $P -- "$1" | awk '{print $1}')
  [ -n "$M" ] || { echo "no such path $1"; exit 1; }
  git update-index --cacheinfo $M,$B,"$1"; shift 2
done
T=$(git write-tree); rm -f $GIT_INDEX_FILE
GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $T -p $P -F $MSG
