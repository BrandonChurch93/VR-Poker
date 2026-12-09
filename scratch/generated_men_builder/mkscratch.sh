#!/bin/bash
# mkscratch.sh <src scratch> <src commit> <dst scratch> <dst commit>: a hard-linked copy of a scratch, turned into
# another commit's tree by writing only the files that differ (tmp + mv, so no link is written through).
set -e
SRC=$1; SC=$2; DST=$3; DC=$4
[ -e "$DST" ] && { echo "$DST exists"; exit 1; }
cp -al "$SRC" "$DST"
cd /home/user/workspace/VR-Poker
unset GIT_INDEX_FILE
git diff --name-status --no-renames "$SC" "$DC" | while IFS=$'\t' read -r st f; do
  case "$st" in
    D) rm -f "$DST/$f";;
    *) mkdir -p "$(dirname "$DST/$f")"; git show "$DC:$f" > "$DST/$f.tmp~"; mv -f "$DST/$f.tmp~" "$DST/$f";;
  esac
done
echo "made $DST = $DC from $SRC ($SC)"
