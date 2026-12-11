#!/bin/bash
# file.sh <tests/x.test.ts>...: each named file alone, one after the other, on the checked-out commit, nothing beside.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6121
for t in "$@"; do n=$(basename $t .test.ts); f=$D/file.$n.on$S.log
{ echo "HEAD $(git rev-parse HEAD) changes: $(git status --short | wc -l)"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit --project nights $t 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') status $(git status --short | wc -l) disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "Headset: UNKNOWN"; } > $f 2>&1
touch /tmp/stamp/done.file.$n.$S; done
touch /tmp/stamp/done.files.$S
