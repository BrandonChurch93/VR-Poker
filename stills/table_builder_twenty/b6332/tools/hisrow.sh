#!/bin/bash
# hisrow.sh: one named test of tests/scene.sal.keys-part.test.ts as it stands on the checked-out commit (clean); no file laid, one run, nothing beside.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(pgrep -af 'still-file|chrome|vitest' | grep -v pgrep | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6332; f=$D/hisrow.${ZZ_TAG:-one}.on$S.log
{ echo "HEAD $(git rev-parse HEAD) changes: 0"; echo "NAME $ZZ_NAME"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights tests/scene.sal.keys-part.test.ts -t "$ZZ_NAME" 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; } > $f
echo "after: status $(git status --short | wc -l)" >> $f; touch /tmp/b6332/done.${ZZ_TAG:-one}.$S
