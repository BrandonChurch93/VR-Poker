#!/bin/bash
# B7460 part 5: the two trees' lists under public, blob by blob. By number only; no blob's bytes shown; no copy.
export GIT_NO_LAZY_FETCH=1
C=/dev/shm/c79
A=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
B=$(git -C $C rev-parse d3a519d4e)
T0=$(date +%s.%N)
echo "list_b7460.sh; clock $(TZ=America/Boise date '+%-I:%M:%S %p'); pair $A; other $B; clone HEAD $(git -C $C rev-parse HEAD)"
size() { [ "$1" = 0000000000000000000000000000000000000000 ] && { echo "none"; return; }; git -C $C cat-file -s "$1" 2>/dev/null || echo "not-in-clone"; }
echo "==== NAMES UNDER public THAT DIFFER (status, name, pair's blob, pair's bytes, other's blob, other's bytes)"
N=0
while IFS=$'\t' read -r meta name; do
  set -- $meta; a=$3; b=$4; st=$5
  echo "$st $name | pair $a $(size $a) | other $b $(size $b)"
  N=$((N+1))
done < <(git -C $C diff-tree -r --raw --no-renames --no-abbrev "$A" "$B" -- public)
echo "count of names that differ: $N"
echo "==== public ON EACH TREE (names, blobs in the clone, blobs not in the clone, bytes of those in the clone)"
for T in "$A" "$B"; do
  git -C $C ls-tree -r "$T" -- public | awk '{print $3}' | git -C $C cat-file --batch-check 2>/dev/null | awk -v t="$T" '{n++; if ($2=="blob") {h++; s+=$3} else m++} END {printf "%s: names %d, in clone %d, not in clone %d, bytes %d (%.1f MB)\n", substr(t,1,9), n, h, m+0, s, s/1048576}'
done
echo "==== THE PAIR'S public BY FIRST FOLDERS (names, bytes of blobs in the clone)"
git -C $C ls-tree -r "$A" -- public | awk '{print $3" "$4}' | while read -r b p; do echo "$(git -C $C cat-file -s $b 2>/dev/null || echo 0) $p"; done | awk '{split($2,q,"/"); k=q[1]"/"q[2]"/"q[3]; n[k]++; s[k]+=$1} END {for (k in n) printf "%10d B %5d names %s\n", s[k], n[k], k}' | sort -k4
T1=$(date +%s.%N)
echo "seconds $(echo "$T1 - $T0" | bc -l | cut -c1-5)"
