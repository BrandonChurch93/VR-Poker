#!/bin/bash
# c112q2.sh: c112q.sh's three reads again where its own limits left them unshown. At rest: no draw, no fetch, no
# file written, no line changed. Prints at most 80 lines.
#  (a1) mp.base.ts: the lines that name the page it opens (goto, .html, a url), cut at 210 letters.
#  (a2) lights.base.ts (my /tmp copy, read only): the lines that set a lamp to cast, and the shadow's size and bias.
#  (b)  the fit file's history as my main clone holds it: is the clone shallow; how many commits up to bcbbbe7c touch
#       the file; and what the one commit c112q.sh found does to the lines of normalsUp.
cd /home/user/workspace/vr-poker || exit 2
echo "== (a1) mp.base.ts: lines naming the page it opens ($(grep -c -E 'goto\(' /tmp/l99/mp.base.ts) lines call goto)"
grep -n -E "goto\(|\.html|const url|URL\(|vite|--port" /tmp/l99/mp.base.ts | cut -c1-210 | head -22
echo "== (a2) lights.base.ts: lines that set a cast, a map size or a bias ($(grep -c -E 'castShadow' /tmp/l99/lights.base.ts) lines name castShadow)"
grep -n -E "castShadow|mapSize|\.bias|normalBias|shadow\.radius|shadow\.camera|shadowMapPx" /tmp/l99/lights.base.ts | cut -c1-210 | head -24
echo "== (b) the clone: shallow $(git rev-parse --is-shallow-repository); commits up to bcbbbe7c that touch pipeline/mouth/fit/donnie.json: $(GIT_NO_LAZY_FETCH=1 timeout 25 git log --oneline bcbbbe7c -- pipeline/mouth/fit/donnie.json 2>/dev/null | wc -l); the oldest of them: $(GIT_NO_LAZY_FETCH=1 timeout 25 git log --format='%h %ad' --date=format:'%b %d %H:%M' bcbbbe7c -- pipeline/mouth/fit/donnie.json 2>/dev/null | tail -1)"
echo "== (b) 708fd2123 on the fit file: its lines about normalsUp (+ added, - taken)"
GIT_NO_LAZY_FETCH=1 timeout 25 git show --format='%h parents: %p' 708fd2123 -- pipeline/mouth/fit/donnie.json 2>&1 | grep -n -E "^[0-9a-f]{7,} parents|normalsUp" -A9 | cut -c1-120 | head -26
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
