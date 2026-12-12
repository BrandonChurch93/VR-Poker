#!/bin/bash
# c148.sh <print limit> <main clone> <tree folder>...
# B6751 (3): what a run tree under /tmp is. Reads only; writes nothing, deletes nothing.
# For each folder: its HEAD, the clone it hangs on (git-common-dir), how many remote branches of the main clone hold HEAD,
# the count of lines of "git status --porcelain" (changed or not tracked), whether node_modules is a link (and to where) or a folder,
# and its six largest top entries by du -sm.
LIM=$1; CL=$2; shift 2
O=""
for d in "$@"; do
  [ -d "$d" ] || { O="$O$d: NOT THERE"$'\n'; continue; }
  h=$(cd "$d" && GIT_NO_LAZY_FETCH=1 timeout 20 git rev-parse HEAD 2>/dev/null)
  c=$(cd "$d" && GIT_NO_LAZY_FETCH=1 timeout 20 git rev-parse --git-common-dir 2>/dev/null)
  b=$(cd "$d" && GIT_NO_LAZY_FETCH=1 timeout 20 git rev-parse --abbrev-ref HEAD 2>/dev/null)
  s=$(cd "$d" && GIT_NO_LAZY_FETCH=1 timeout 60 git status --porcelain 2>/dev/null | wc -l)
  r=$(cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 20 git branch -r --contains "$h" 2>/dev/null | wc -l)
  if [ -L "$d/node_modules" ]; then nm="a link to $(readlink "$d/node_modules")"; elif [ -d "$d/node_modules" ]; then nm="a folder"; else nm="none"; fi
  O="$O$d: HEAD ${h:-not a git tree} (${b:-?}); hangs on ${c:-?}; status lines $s; remote branches of the main clone that hold HEAD: $r; node_modules: $nm"$'\n'
  O="$O$d largest top entries, MB: $(cd "$d" && du -sm -- * .[!.]* 2>/dev/null | sort -rn | head -6 | awk '{printf "%s %s; ", $2, $1}')"$'\n'
done
T=$(printf '%s' "$O" | wc -l); printf '%s' "$O" | head -n "$LIM" | cut -c1-500
echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM)"
