#!/bin/bash
# c112q.sh: three reads at rest for the paper of rows 7 and 8 (the NEXT of Mail 475). No draw, no fetch, no file
# written, no line changed. Prints at most 90 lines.
#  (a1) my own page test as bcbbbe7c holds it (the /tmp copy mp.base.ts): its import lines and its lines that name a
#       shadow, a loader, the lights or the capture, to say whether its draw goes through Donnie's loader and a shadow pass.
#  (a2) my /tmp copy of the light's file (lights.base.ts, read only): its lines that name a shadow, with the count.
#  (b)  the history of the key normalsUp in my own fit file, as my main clone holds it up to bcbbbe7c: each commit that
#       adds or takes a line naming normalsUp or a line of its film block, with its date.
cd /home/user/workspace/vr-poker || exit 2
echo "== (a1) mp.base.ts: import lines"
grep -n -E "^import |^} from |from \"" /tmp/l99/mp.base.ts | cut -c1-210 | head -30
echo "== (a1) mp.base.ts: lines naming a shadow, a loader, the lights, the capture ($(grep -c -i -E 'shadow' /tmp/l99/mp.base.ts) lines name a shadow)"
grep -n -i -E "shadowMap|castShadow|receiveShadow|loadDonnie|built/load|buildLights|world/lights|capture/api|startCapture|WebGLRenderer\(" /tmp/l99/mp.base.ts | cut -c1-210 | head -24
echo "== (a2) lights.base.ts: lines naming a shadow ($(grep -c -i 'shadow' /tmp/l99/lights.base.ts) lines)"
grep -n -i "shadow" /tmp/l99/lights.base.ts | cut -c1-210 | head -16
echo "== (b) commits up to bcbbbe7c that change a line naming normalsUp in pipeline/mouth/fit/donnie.json"
GIT_NO_LAZY_FETCH=1 timeout 25 git log --format='%h %ad %s' --date=format:'%b %d %H:%M' -G'normalsUp' bcbbbe7c -- pipeline/mouth/fit/donnie.json 2>&1 | cut -c1-160 | head -12
echo "rc ${PIPESTATUS[0]}"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew."
