#!/bin/bash
# c163.sh <print limit> <clone> <blob id, 40 hex> <path's last name>
# B6804 (1). By git alone in my clone: reads only, no fetch (GIT_NO_LAZY_FETCH=1, --no-optional-locks). Writes no file,
# deletes nothing, pushes nothing. It meets nothing.
# One pass of git log --remotes --raw --no-abbrev -m --root (every commit under the remote names, merges against each
# parent, the shallow ends as roots): each line where <blob> is the new side (a commit that brings the bytes in) or the old
# side (a commit that takes them out), with the path. Then for the oldest commit that brings it in: its date, subject,
# author, and the remote names that hold that commit (count, first 4 by name).
# Second way, said beside: the commits under the remote names that touch a path ending in <path's last name> (count).
LIM=${1:-40}; C=$2; B=$3; N=$4
export GIT_NO_LAZY_FETCH=1
g() { timeout 240 git --no-optional-locks -C "$C" "$@"; }
OUT=$(
echo "BLOB $B: in the store: $(g cat-file -e "$B" 2>/dev/null && echo YES || echo NO); size $(g cat-file -s "$B" 2>/dev/null) B. Commits under the remote names: $(g rev-list --remotes 2>/dev/null | wc -l); shallow ends: $(wc -l < "$(g rev-parse --git-common-dir)/shallow" 2>/dev/null || echo 0)"
hits=$(g log --remotes --raw --no-abbrev -m --root --format='C %H %cs' 2>/dev/null | B="$B" awk '
  $1=="C"{c=$2; d=$3; next}
  /^:/{ if($4==ENVIRON["B"]) print "IN " c " " d " " $NF; else if($3==ENVIRON["B"]) print "OUT " c " " d " " $NF }' | sort -u)
echo "LINES: brings the bytes in $(printf '%s\n' "$hits" | grep -c '^IN '); takes them out $(printf '%s\n' "$hits" | grep -c '^OUT ')"
printf '%s\n' "$hits" | grep . | sort -k3,3 -k1,1 | while read -r k c d p; do echo "$k commit ${c:0:8} $d path $p"; done
first=$(printf '%s\n' "$hits" | grep '^IN ' | sort -k3,3 | head -1 | awk '{print $2}')
if [ -n "$first" ]; then
  echo "OLDEST THAT BRINGS IT IN: $(g log -1 --format='%H %cs | %an | %s' "$first" | cut -c1-230)"
  echo "  parents: $(g log -1 --format='%p' "$first"); a shallow end: $(grep -c "^$first" "$(g rev-parse --git-common-dir)/shallow")"
  rn=$(g for-each-ref --contains "$first" --format='%(refname:short)' refs/remotes 2>/dev/null)
  echo "  remote names that hold it: $(printf '%s\n' "$rn" | grep -c .); first 4 by name: $(printf '%s\n' "$rn" | head -4 | tr '\n' ' ')"
  echo "  its tree holds the blob: $(g ls-tree -r "$first" 2>/dev/null | grep -c "$B") path(s): $(g ls-tree -r "$first" 2>/dev/null | grep "$B" | cut -f2 | head -2 | tr '\n' ' ')"
fi
echo "SECOND WAY: commits under the remote names whose raw lines name a path ending in $N: $(g log --remotes --raw --no-abbrev -m --root --format='C %H' 2>/dev/null | N="$N" awk '$1=="C"{c=$2; next} /^:/{ if(index($NF, ENVIRON["N"]) && !s[c]++) n++ } END{print n+0}')"
echo "This read meets nothing. Nothing deleted, nothing fetched, no file written by the tool."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
)
printf '%s\n' "$OUT" | head -n "$LIM" | cut -c1-300
n=$(printf '%s\n' "$OUT" | wc -l); echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"
