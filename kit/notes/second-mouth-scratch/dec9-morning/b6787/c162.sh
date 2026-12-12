#!/bin/bash
# c162.sh <print limit> <folder> <clone> <c159's print> <most find-object reads>
# B6787 (2), the part c161 left: the first holder of each of the 71 names. By git alone: reads only, no fetch
# (GIT_NO_LAZY_FETCH=1, --no-optional-locks). Writes no file, deletes nothing, pushes nothing. It meets nothing.
# The names as c161 took them (c159's lines "ON NO TREE READ: <path> ("); git hash-object --no-filters of each under <folder>.
# Then EVERY remote name of <clone>, by name order: git ls-tree -r of its tip, one awk pass for the blobs still without a
# holder; a blob found gets that remote name as its first holder by name order and leaves the list.
# For blobs on no remote tip: git log --remotes --find-object=<blob>, the oldest commit printed (at most <most> such reads).
# Prints: counts; the holders by remote name with how many names each is first for; the names with no tip; lines left out.
LIM=${1:-40}; F=$2; C=$3; P=$4; MOST=${5:-10}
export GIT_NO_LAZY_FETCH=1
g() { timeout 120 git --no-optional-locks -C "$C" "$@"; }
OUT=$(
names=$(grep '^ON NO TREE READ: ' "$P" | sed -e 's/^ON NO TREE READ: //' -e 's/ ([0-9][0-9]* B; .*$//')
left=$(printf '%s\n' "$names" | grep . | while IFS= read -r p; do [ -f "$F/$p" ] && echo "$(git hash-object --no-filters -- "$F/$p") $p"; done)
echo "NAMES from c159's print: $(printf '%s\n' "$names" | grep -c .) (71 said); hashed under the folder: $(printf '%s\n' "$left" | grep -c .)"
tips=$(g for-each-ref --sort=refname --format='%(objectname) %(refname:short)' refs/remotes)
nt=0; FOUND=""
while IFS=' ' read -r c r; do
  [ -z "$c" ] && continue
  [ -z "$(printf '%s' "$left" | grep .)" ] && break
  nt=$((nt+1))
  hit=$(g ls-tree -r "$c" 2>/dev/null | H="$left" awk 'BEGIN{n=split(ENVIRON["H"],a,"\n"); for(i=1;i<=n;i++){split(a[i],b," "); if(b[1]!="") want[b[1]]=1}} ($3 in want) && !seen[$3]++ {print $3}')
  [ -z "$hit" ] && continue
  for h in $hit; do
    FOUND="$FOUND
$r ${c:0:8} $(printf '%s\n' "$left" | grep "^$h " | head -1 | cut -c42-)"
    left=$(printf '%s\n' "$left" | grep -v "^$h ")
  done
done <<EOF
$tips
EOF
nf=$(printf '%s\n' "$FOUND" | grep -c .); nl=$(printf '%s\n' "$left" | grep -c .)
echo "REMOTE TIPS read: $nt of $(printf '%s\n' "$tips" | grep -c .). Names with a first holder among the tips: $nf. Names on no remote tip: $nl. Sum $((nf+nl))."
printf '%s\n' "$FOUND" | grep . | awk '{k=$1" at "$2; c[k]++} END{for(k in c) print c[k], k}' | sort -k1,1nr -k2 | while read -r n k; do echo "FIRST HOLDER by name order: $k: $n names"; done
k=0
printf '%s\n' "$left" | grep . | while IFS=' ' read -r h p; do
  k=$((k+1))
  if [ $k -le "$MOST" ]; then
    o=$(g log --remotes --format='%h %cs' --find-object="$h" 2>/dev/null | tail -1)
    echo "ON NO REMOTE TIP: $p (blob ${h:0:8}); oldest commit under the remote names that adds or drops it: ${o:-none printed}"
  else echo "ON NO REMOTE TIP: $p (blob ${h:0:8}); not looked up (over the $MOST reads)"; fi
done
printf '%s\n' "$FOUND" | grep . | sort | while read -r r c p; do echo "NAME: $p first on $r at $c"; done
echo "This read meets nothing. Nothing deleted, nothing fetched, no file written by the tool."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
)
printf '%s\n' "$OUT" | head -n "$LIM" | cut -c1-300
n=$(printf '%s\n' "$OUT" | wc -l); echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"
