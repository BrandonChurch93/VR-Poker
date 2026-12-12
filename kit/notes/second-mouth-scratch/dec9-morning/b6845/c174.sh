#!/bin/bash
# c174.sh <print limit>  -- B6845 ALSO: what stands on my disk, MB each, by du alone. It moves nothing and deletes nothing.
# One du at a time, each under a 100 s bound. It prints the largest folders of /tmp, of my home, of the workspace and of
# /tmp/l99 and the clone's .git, so a list on paper can be made. Its own print goes to /tmp/l99/c174.last.
L=$1; O=$(mktemp /tmp/l99/c174.XXXX)
echo "df: $(df -m / | awk 'NR==2{print $1, "size " $2 " MB, used " $3 ", free " $4}')" >> $O
for D in /tmp /home/user /home/user/workspace /home/user/workspace/vr-poker /tmp/l99 /root; do
  [ -d $D ] || continue
  echo "== $D, the 9 largest, MB:" >> $O
  timeout 100 du -xsm $D/* $D/.[!.]* 2>/dev/null | sort -rn | head -9 | awk '{printf " %s MB %s\n", $1, $2}' >> $O
done
echo "far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw." >> $O
head -n $L $O | cut -c1-150; T=$(wc -l < $O); echo "($(( T > L ? T - L : 0 )) lines left out of $T)"; mv $O /tmp/l99/c174.last
