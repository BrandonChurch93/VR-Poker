#!/bin/bash
# out/work/men/b5552.sh: B5552 (2): on the checkout as it stands, each alone: tsc; the three men's groups; b707-sip-look by itself.
cd /home/user/workspace/VR-Poker
O=out/work/men/holds
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
{ echo "HEAD $(git rev-parse HEAD) status lines: $(git status --short | wc -l)"; echo "TSC START $(t)"; npx tsc --noEmit 2>&1 | tail -30; echo "TSC EXIT ${PIPESTATUS[0]}"; echo "END $(t)"; } > $O/b5552.tsc.raw.txt 2>&1
for g in sal vince donnie; do
  { echo "HEAD $(git rev-parse HEAD)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/scene.$g. tests/world.$g. 2>&1; echo "EXIT $?"; echo "END $(t)"; } > $O/b5552.$g.raw.txt 2>&1
done
{ echo "HEAD $(git rev-parse HEAD)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/scene.sal.b707-sip-look.test.ts 2>&1; echo "EXIT $?"; echo "END $(t)"; } > $O/b5552.b707.raw.txt 2>&1
