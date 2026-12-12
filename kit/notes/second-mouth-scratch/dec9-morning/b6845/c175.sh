#!/bin/bash
# c175.sh <print limit> <how many a folder> <folder> [<folder> ...]  -- B6845 ALSO: the largest things inside each folder
# named, MB each, by du alone, and each folder's file count. It moves nothing and deletes nothing. One du at a time, each
# under a 100 s bound. Its own print goes to /tmp/l99/c175.last.
L=$1; K=$2; shift 2; O=$(mktemp /tmp/l99/c175.XXXX)
for D in "$@"; do
  [ -d $D ] || { echo "== $D: not there" >> $O; continue; }
  echo "== $D: $(timeout 100 du -xsm $D 2>/dev/null | cut -f1) MB in all; link: $([ -L $D ] && echo yes || echo no). Its $K largest, MB:" >> $O
  timeout 100 du -xsm $D/* $D/.[!.]* 2>/dev/null | sort -rn | head -$K | awk '{printf " %s MB %s\n", $1, $2}' >> $O
done
echo "far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw." >> $O
head -n $L $O | cut -c1-150; T=$(wc -l < $O); echo "($(( T > L ? T - L : 0 )) lines left out of $T)"; mv $O /tmp/l99/c175.last
