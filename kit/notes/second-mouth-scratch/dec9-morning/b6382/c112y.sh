#!/bin/bash
# c112y.sh: a read at rest of bcbbbe7c's own src lines, by git in my main clone, no fetch, no file written, no line
# changed. For B6382 (4)'s paper: where the game sets a draw to cast or take a lamp's shadow, and the shadow's own
# numbers, so the paper can say whether my piece's draws and the head's stand under his top lamp's shadow.
# Usage: bash c112y.sh   (prints at most 70 lines)
cd /home/user/workspace/vr-poker || exit 2
echo "== lines of bcbbbe7c's src that name a shadow (file:line: the line, cut at 200 letters)"
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -n -E "castShadow|receiveShadow|shadowSide|shadowMap|shadow\.(mapSize|bias|normalBias|radius|camera)" bcbbbe7c -- src 2>&1 | sed 's/^bcbbbe7c://' | cut -c1-200 | head -60
echo "rc ${PIPESTATUS[0]}"
echo "== files of bcbbbe7c's src that name a shadow, with their counts"
GIT_NO_LAZY_FETCH=1 timeout 20 git grep -c -E "castShadow|receiveShadow|shadowSide|shadowMap" bcbbbe7c -- src 2>&1 | sed 's/^bcbbbe7c://' | head -10
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
