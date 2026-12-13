#!/usr/bin/env bash
# publish_b7251.sh <sheet|key> (B7251 (3); pushed before it runs). By the scratch clone's store alone, no work tree touched, no fetch.
# sheet: the sheet's file onto branch sheets/mouth1 (its tip 85f5befe as the parent). key: the key's file, unopened and unprinted, as the one file of a
# commit with no parent on a branch of its own, mouth1/key-b7251.
set -u; C=/dev/shm/c79; S=/dev/shm/mi/b7251; export GIT_NO_LAZY_FETCH=1 TMPDIR=/dev/shm/mi/tmp; TR='Co-authored-by: Perplexity <noreply@perplexity.ai>'
case "${1:-}" in
sheet) PARENT=85f5befe54dd1dc4db538dd19e4ee5045251faff; F=$S/vince_laugh_sheet_20.png; P=sheets/mouth1/vince_laugh_sheet_20.png; [ -s $F ] || { echo "STOPPED: no sheet"; exit 3; }
  [ "$(git -C $C ls-remote origin refs/heads/sheets/mouth1 | cut -f1)" = $PARENT ] || { echo "STOPPED: the branch's tip is not $PARENT"; exit 4; }
  export GIT_INDEX_FILE=$S/index_sheet; [ -e $GIT_INDEX_FILE ] && { echo "STOPPED: run already"; exit 6; }
  git -C $C read-tree $PARENT && b=$(git -C $C hash-object -w $F) && git -C $C update-index --add --cacheinfo 100644,$b,$P && t=$(git -C $C write-tree --missing-ok) \
    && c=$(printf 'b7251: blind sheet 20 (Vince, the laugh from the seat; two kinds, six rows; no key here)\n\n%s\n' "$TR" | git -C $C commit-tree $t -p $PARENT) \
    && git -C $C -c gc.auto=0 push -q origin $c:refs/heads/sheets/mouth1 || { echo "STOPPED: a step failed"; exit 5; }
  echo "the sheet's commit $c on sheets/mouth1, path $P, blob $b; the remote's tip now $(git -C $C ls-remote origin refs/heads/sheets/mouth1 | cut -f1)";;
key) K=$S/key_b7251.txt; [ -s $K ] || { echo "STOPPED: no key"; exit 3; }; [ -z "$(git -C $C ls-remote origin refs/heads/mouth1/key-b7251)" ] || { echo "STOPPED: the key's branch is there already"; exit 6; }
  b=$(git -C $C hash-object -w $K) && t=$(printf '100644 blob %s\tkey_b7251.txt\n' $b | git -C $C mktree) \
    && c=$(printf 'b7251: the key of blind sheet 20, unread by the builder\n\n%s\n' "$TR" | git -C $C commit-tree $t) && git -C $C -c gc.auto=0 push -q origin $c:refs/heads/mouth1/key-b7251 || { echo "STOPPED: a step failed"; exit 5; }
  echo "the key's commit $c on mouth1/key-b7251, path key_b7251.txt; the key not opened, not printed; the remote's tip now $(git -C $C ls-remote origin refs/heads/mouth1/key-b7251 | cut -f1)";;
*) echo "no such stage"; exit 1;;
esac
