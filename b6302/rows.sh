#!/bin/bash
# rows.sh: on the checked-out clean commit, the maker's --check, then the eight files that read the list or the search; one process at a time.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
[ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || exit 1
S=$(git rev-parse --short=8 HEAD); D=/home/user/see/b6302; mkdir -p $D; f=$D/rows.on$S.log
{ echo "HEAD $(git rev-parse HEAD) changes: 0"; echo "START $(TZ=America/Denver date '+%-I:%M:%S %p')"; npx tsx pipeline/table/make_serve_places.ts --check 2>&1 | tail -1; echo "CHECK EXIT ${PIPESTATUS[0]}"
NO_COLOR=1 npx vitest run --project unit --project nights tests/table.serve.places.test.ts tests/table.serve.promises.test.ts tests/table.serve.arcs.test.ts tests/table.rideover.test.ts tests/table.floor-places.test.ts tests/table.bought.spread.test.ts tests/table.bought.test.ts tests/table.landing.test.ts 2>&1; echo "EXIT $? END $(TZ=America/Denver date '+%-I:%M:%S %p') disk $(df -m /home/user | tail -1 | awk '{print $4}') MB"; echo "after: status $(git status --short | wc -l)"; echo "Headset: UNKNOWN"; } > $f
touch /tmp/flare91/done.rows.$S
