#!/bin/bash
# simulate cherry-picks over a base without a working tree: pick.sh <base> <sha>...
base=$1; shift
cur=$base
for c in "$@"; do
  out=$(git merge-tree --write-tree --merge-base=$c^ $cur $c 2>&1); rc=$?
  tree=$(echo "$out" | head -1)
  if [ $rc -ne 0 ]; then echo "CONFLICT $(git log -1 --format='%h %s' $c | cut -c1-90)"; echo "$out" | grep -E "CONFLICT|Auto-merging" | head -8; 
  else echo "ok       $(git log -1 --format='%h %s' $c | cut -c1-90)"; fi
  cur=$(git -c user.name=x -c user.email=x@x commit-tree $tree -p $cur -m "sim pick $c")
done
echo "TIP $cur"
