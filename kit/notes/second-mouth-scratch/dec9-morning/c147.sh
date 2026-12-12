#!/bin/bash
# c147.sh <print limit> <clone> <rev> <work folder of mine> <folder names to skip, comma list> <named file>...
# B6747 (5): which of what I keep under /tmp is on a remote already. Reads only; writes its own lists into <work folder> (text, small).
# By blob id: a file is "on the tree" when a file of the same bytes (git hash-object --no-filters, nothing written to the clone)
# stands at some path of <rev>'s tree (git ls-tree -r). It says nothing of any other branch or commit.
# Named files first: path, sha256 (first 8), MB, and the path it stands at in the tree or "on no path of the tree".
# Then every folder /tmp/*/ not skipped, largest first by the sum of its files' sizes: files, MB, files on the tree, MB on the tree, MB not.
LIM=$1; CL=$2; REV=$3; WD=$4; SKIP=",$5,"; shift 5
mkdir -p "$WD"; O="$WD/c147.lines"; : > "$O"
cd "$CL" || { echo "CLONE NOT READ"; exit 2; }
GIT_NO_LAZY_FETCH=1 timeout 60 git ls-tree -r "$REV" > "$WD/c147.tree" 2>/dev/null
[ -s "$WD/c147.tree" ] || { echo "TREE NOT READ: $REV"; exit 2; }
echo "the tree of $REV: $(wc -l < "$WD/c147.tree") files" >> "$O"
for f in "$@"; do
  [ -f "$f" ] || { echo "NAMED $f: NOT THERE" >> "$O"; continue; }
  id=$(git hash-object --no-filters "$f"); s=$(sha256sum "$f" | cut -c1-8); b=$(stat -c %s "$f")
  p=$(awk -F'\t' -v id="$id" '{split($1,a," "); if (a[3]==id) {print $2; exit}}' "$WD/c147.tree")
  echo "NAMED $f $s $(awk -v b="$b" 'BEGIN{printf "%.1f", b/1048576}') MB: $([ -n "$p" ] && echo "at $p in the tree" || echo "on no path of the tree")" >> "$O"
done
: > "$WD/c147.dirs"
for d in /tmp/*/; do
  n=$(basename "$d"); case "$SKIP" in *",$n,"*) continue;; esac
  find "$d" -xdev -type f -printf '%s\t%p\n' 2>/dev/null > "$WD/c147.list"
  cut -f2- "$WD/c147.list" | git hash-object --no-filters --stdin-paths > "$WD/c147.ids" 2>/dev/null
  if [ "$(wc -l < "$WD/c147.ids")" -ne "$(wc -l < "$WD/c147.list")" ]; then printf '%s\t%s\tNOT READ\n' "$(awk -F'\t' '{s+=$1} END{printf "%.1f", s/1048576}' "$WD/c147.list")" "$n" >> "$WD/c147.dirs"; continue; fi
  paste "$WD/c147.ids" "$WD/c147.list" > "$WD/c147.both"
  awk -F'\t' -v name="$n" 'FNR==NR{split($1,a," "); on[a[3]]=1; next} {n++; s+=$2; if ($1 in on) {m++; t+=$2}} END{printf "%.1f\t%s\t%d files; on the tree %d files, %.1f MB; not on it %.1f MB\n", s/1048576, name, n, m, t/1048576, (s-t)/1048576}' "$WD/c147.tree" "$WD/c147.both" >> "$WD/c147.dirs"
done
sort -t"$(printf '\t')" -k1,1nr "$WD/c147.dirs" | awk -F'\t' '{printf "/tmp/%s %s MB: %s\n", $2, $1, $3}' >> "$O"
awk -F'\t' '{s+=$1} END{printf "ALL FOLDERS READ: %d, %.1f MB by the files'"'"' sizes. Skipped by name: '"$5"'\n", NR, s}' "$WD/c147.dirs" >> "$O"
T=$(wc -l < "$O"); head -n "$LIM" "$O" | cut -c1-400
echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM)"
