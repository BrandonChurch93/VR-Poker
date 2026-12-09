#!/bin/bash
# mkc.sh <parent commit> <message file> <repo path>=<abs file> ...   -> prints the new commit
R=/home/user/workspace/VR-Poker; P="$1"; M="$2"; shift 2
export GIT_INDEX_FILE=/tmp/gen/wr/idx.$$; rm -f $GIT_INDEX_FILE
git -C $R read-tree "$P" || exit 1
for kv in "$@"; do if [ "${kv:0:1}" = "-" ]; then git -C $R update-index --force-remove "${kv:1}" || exit 1; continue; fi; p="${kv%%=*}"; f="${kv#*=}"; b=$(git -C $R hash-object -w "$f") || exit 1; git -C $R update-index --add --cacheinfo 100644,$b,"$p" || exit 1; done
T=$(git -C $R write-tree) || exit 1
rm -f $GIT_INDEX_FILE; unset GIT_INDEX_FILE
[ "$(grep -c '^Co-authored-by: Perplexity <noreply@perplexity.ai>$' "$M")" = 1 ] || { echo "trailer count wrong"; exit 1; }
git -C $R -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" commit-tree $T -p "$P" -F "$M"
