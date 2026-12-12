#!/bin/bash
# c248.sh <print limit>  -- B7153 (2): by file, no start, no page, no checkout. Reads lines 34 to 76 of src/faces/headcast.ts
#  at the draw's tree bcbbbe7c by git show on the commit: which draws of a head the page keeps from casting.
#  It is a read. It changes no file but its print.
L=${1:-40}; D=/tmp/l99; O=$D/c248.full.txt; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b
{
echo "c248.sh at $(TZ=America/Boise date '+%-I:%M:%S %p'): src/faces/headcast.ts lines 34 to 76 at tree ${C:0:8}, by git show on the commit. No checkout."
GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ show $C:src/faces/headcast.ts | sed -n '34,76p' | nl -v34 -ba | cut -c1-240
echo "   rc ${PIPESTATUS[0]}"
echo "It is a read and calls nothing MET."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > $O 2>&1
head -n $L $O
N=$(wc -l < $O); echo "($(( N > L ? N - L : 0 )) lines left out of $N; limit $L)"
