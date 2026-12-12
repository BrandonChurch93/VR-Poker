#!/bin/bash
# c246.sh <print limit>  -- B7153 (2): by file, no start, no page, no checkout. Reads the page's lines at the draw's tree
#  bcbbbe7c by git grep on the commit: every line of src that sets or reads castShadow, and the lines of the shadow's map
#  (mapSize, bias, normalBias, radius, shadow.camera, shadowMap.type, shadowSide). It is a read. It changes no file but its print.
L=${1:-40}; D=/tmp/l99; O=$D/c246.full.txt; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b
{
echo "c246.sh at $(TZ=America/Boise date '+%-I:%M:%S %p'): the page's lines at tree ${C:0:8}, by git grep on the commit. No checkout."
echo "CASTSHADOW, every line of src:"
GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ grep -n -E 'castShadow' $C -- src | sed -e "s/^$C://" | cut -c1-230
echo "   rc ${PIPESTATUS[0]}"
echo "THE MAP, every line of src:"
GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ grep -n -E 'shadow\.(mapSize|bias|normalBias|radius|camera|blurSamples)|shadowMap\.(type|enabled|autoUpdate)|shadowSide' $C -- src | sed -e "s/^$C://" | cut -c1-230
echo "   rc ${PIPESTATUS[0]}"
echo "It is a read and calls nothing MET."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > $O 2>&1
head -n $L $O
N=$(wc -l < $O); echo "($(( N > L ? N - L : 0 )) lines left out of $N; limit $L)"
