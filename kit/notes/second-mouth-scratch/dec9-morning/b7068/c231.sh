#!/bin/bash
# c231.sh <print limit>  -- B7068 (5), by file, no start, no fetch: whether line 1580 of my kept copy of fit_mouth.py
#  (/tmp/l99/s6650tool/fit_mouth.py, the tool that made the trial) stands the same on a pushed tip. It reads my main clone's
#  objects as they are (GIT_NO_LAZY_FETCH=1): my own branch's tip as the clone holds it, and the trees my work trees stand on.
#  Per commit: the remote branches of the clone that hold it, the path of fit_mouth.py, its sha256 and lines, whether the
#  whole file and line 1580 are my kept copy's, and at which line the kept line stands there.
# It is a read. It writes its print alone. Nothing deleted. It calls nothing MET.
L=${1:?print limit}; D=/tmp/l99; O=$D/c231.full.txt; K=$D/s6650tool/fit_mouth.py; R=/home/user/workspace/vr-poker
G(){ GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C $R "$@"; }
{
KL=$(sed -n '1580p' $K); KS=$(sha256sum $K | cut -c1-12)
echo "c231: my kept copy $K: sha256 $KS, $(wc -l < $K) lines; its line 1580: $(echo "$KL" | sed 's/^ *//' | cut -c1-150)"
for ref in origin/agent/mouth-inside 4afd7ee6 bcbbbe7c fafa093e; do
  c=$(G rev-parse --verify -q "$ref^{commit}" | cut -c1-8)
  if [ -z "$c" ]; then echo "$ref: no such commit in my clone: NOT READ"; continue; fi
  nb=$(G branch -r --contains "$c" 2>/dev/null | tr -s ' \n' ' ' | cut -c1-140)
  p=$(G ls-tree -r --name-only "$c" 2>/dev/null | grep -E '(^|/)fit_mouth\.py$' | tr '\n' ' ')
  if [ -z "$p" ]; then echo "$ref ($c; remote branches of my clone that hold it:${nb:- none}): no fit_mouth.py named in its tree, or the tree is not in my clone: NOT READ"; continue; fi
  for q in $p; do
    if ! G cat-file -e "$c:$q" 2>/dev/null; then echo "$ref ($c; remote branches of my clone that hold it:${nb:- none}): $q: the file's bytes are not in my clone: NOT READ"; continue; fi
    s=$(G show "$c:$q" | sha256sum | cut -c1-12); n=$(G show "$c:$q" | wc -l); l=$(G show "$c:$q" | sed -n '1580p')
    at=$(G show "$c:$q" | grep -nF -- "$KL" | cut -d: -f1 | tr '\n' ' ')
    echo "$ref ($c; remote branches of my clone that hold it:${nb:- none}): $q: sha256 $s, $n lines; the whole file my kept copy's: $([ "$s" = "$KS" ] && echo YES || echo NO); its line 1580 my kept copy's: $([ "$l" = "$KL" ] && echo YES || echo NO); the kept line stands there at line: ${at:-nowhere}"
  done
done
echo "Read only. No fetch. Nothing started. Nothing deleted. No test, no bar, no list changes. It calls nothing MET."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-330; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
