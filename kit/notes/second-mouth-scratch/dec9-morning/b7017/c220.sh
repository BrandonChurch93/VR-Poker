#!/bin/bash
# c220.sh <print limit> <from line> <to line> [ref]  -- B7017 (2), by file, no start, NO FETCH: whether my main clone
# holds agent/head-donnie-second, and corner_pit.py as that branch holds it (pipeline/heads/donnie/tripo/second_builder),
# the lines <from> to <to>, each folded at 190. The whole file as the branch holds it is kept beside the print, in my
# tool folder (a copy to read; the branch is changed by nothing). READ ONLY. Nothing deleted. It meets nothing.
L=${1:?print limit}; A=${2:?from}; Z=${3:?to}; R=${4:-origin/agent/head-donnie-second}
D=/tmp/l99; O=$D/c220.$A.full.txt; M=/home/user/workspace/vr-poker; P=pipeline/heads/donnie/tripo/second_builder
G(){ GIT_NO_LAZY_FETCH=1 timeout 20 git -C $M "$@" 2>/dev/null; }
{
echo "c220: my main clone's refs that name head-donnie: $(G for-each-ref --format='%(refname:short) %(objectname:short=8)' | grep -i 'head-donnie' | tr '\n' ';' | cut -c1-400)"
CM=$(G rev-parse -q --verify "$R^{commit}"); echo "the ref $R: ${CM:-NOT HELD by my clone}"
if [ -n "$CM" ]; then
 echo "its commit: $(G log -1 --format='%h %ad %s' --date=format-local:'%b %-d %-I:%M %p' $CM | cut -c1-160)"
 echo "files of $P at it ($(G ls-tree --name-only $CM $P/ | wc -l)): $(G ls-tree --name-only $CM $P/ | sed 's|.*/||' | tr '\n' ' ' | cut -c1-900)"
 B=$(G rev-parse -q --verify "$CM:$P/corner_pit.py"); echo "corner_pit.py: blob ${B:-NOT IN THAT TREE}"
 if [ -n "$B" ]; then
  if G cat-file -e $B; then G cat-file -p $B > $D/c220.corner_pit.py.txt; echo "the blob is held; $(wc -l < $D/c220.corner_pit.py.txt) lines, sha256 $(sha256sum $D/c220.corner_pit.py.txt | cut -c1-12); kept to read at c220.corner_pit.py.txt"
   echo "LINES $A TO $Z, each folded at 190:"; sed -n "${A},${Z}p" $D/c220.corner_pit.py.txt | cat -n | awk -v a="$A" '{n=$1+a-1; sub(/^ *[0-9]+\t/,""); print n": "$0}' | fold -w 190
  else echo "THE BLOB IS NOT HELD by my clone (no fetch made)"; fi
 fi
fi
echo "Read only. No fetch. Nothing started. Nothing deleted. It meets nothing."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
