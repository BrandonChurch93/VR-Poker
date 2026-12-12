#!/bin/bash
# c167.sh <print limit>  -- B6781's read before the draw of B6814 (c). By git and df alone; nothing fetched, nothing written
# but its own print. For the run tree /tmp/wtJ and for /tmp/wt26: the HEAD, how many remote names of my clone hold it, the
# status lines that are not " D" (changed or new files) and the " D" lines (files not in the tree; their bytes are HEAD's).
# For bcbbbe7c (the draw's commit): how many remote names hold it. Then which disk / and /tmp stand on.
L=$1; K=/home/user/workspace/vr-poker; O=$(mktemp /tmp/l99/c167.XXXX)
for W in /tmp/wtJ /tmp/wt26; do H=$(git -C $W rev-parse HEAD)
  echo "$W: HEAD ${H:0:8}, held by $(cd $K && GIT_NO_LAZY_FETCH=1 timeout 20 git branch -r --contains $H | wc -l) remote names; status lines changed or new $(git --no-optional-locks -C $W status --short | grep -vc '^ D'), not in the tree $(git --no-optional-locks -C $W status --short | grep -c '^ D')" >> $O
done
echo "bcbbbe7c: held by $(cd $K && GIT_NO_LAZY_FETCH=1 timeout 20 git branch -r --contains bcbbbe7cec31e2bd19432646fd0917d77837c39b | wc -l) remote names" >> $O
echo "disk of /: $(df -m / | awk 'NR==2{print $1, $4 " MB free"}'); disk of /tmp: $(df -m /tmp | awk 'NR==2{print $1, $4 " MB free"}')" >> $O
echo "far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw." >> $O
head -n $L $O | cut -c1-240; T=$(wc -l < $O); echo "($(( T > L ? T - L : 0 )) lines left out of $T)"; mv $O /tmp/l99/c167.last
