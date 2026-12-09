#!/bin/bash
# wholehash.sh <scratch dir> <commit> <out prefix>
# every path the commit's tree names: present and equal / present and DIFFERS / MISSING in the scratch; and every file of the scratch the tree does not name (NEW).
S="$1"; C="$2"; O="$3"
R=/home/user/workspace/VR-Poker
git -C $R ls-tree -r "$C" | awk -F'\t' '{split($1,a," "); print a[3] "\t" $2}' | sort -t$'\t' -k2 > $O.want
cd "$S" || exit 1
cut -f2 $O.want | while IFS= read -r p; do [ -f "$p" ] && echo "$p"; done > $O.present
git -C $R hash-object --no-filters --stdin-paths < <(sed "s|^|$S/|" $O.present) > $O.hashes
paste $O.hashes $O.present | sort -t$'\t' -k2 > $O.have
join -t$'\t' -1 2 -2 2 $O.have $O.want | awk -F'\t' '$2!=$3{print $1}' > $O.differs
comm -13 <(sort $O.present) <(cut -f2 $O.want | sort) > $O.missing
find . -path ./.git -prune -o -path ./node_modules -prune -o -path ./.tools -prune -o -type f -print 2>/dev/null | sed 's|^\./||' | sort > $O.all
comm -23 $O.all <(cut -f2 $O.want | sort) > $O.new
echo "tree names $(wc -l < $O.want); present $(wc -l < $O.present); DIFFER $(wc -l < $O.differs); MISSING $(wc -l < $O.missing); NEW (not in tree) $(wc -l < $O.new)"
