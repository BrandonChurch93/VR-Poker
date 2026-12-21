#!/usr/bin/env bash
set -eox pipefail
s=/tmp/B16911
TZ=America/Boise date -Is
git log -1 --format='%H %T'
test "$(git rev-parse HEAD)" = 36d0cbae36edd8fb28d4f4864fea8d74443884a8
test "$(git rev-parse HEAD^{tree})" = 5f8d83b8bfca0389e0866a49f08fe4902bc34e2f
git status -sb
test -z "$(git status --porcelain)"
df -B1 .
test "$(df -B1 --output=avail . |tail -1)" -ge 5368709120
test ! -e out/work/play
test ! -e "$s/site"
test ! -e "$s/rollback"
test -z "${VRP_SKIP_LOBBY_STILL-}"
time npm run build:play
echo buildExit=0
TZ=America/Boise date -Is
cp -a out/work/play/{site,build.json,dist.stamp.json} "$s/"
cp -a "$s/site" "$s/rollback"
node "$s/measure.mjs" before
node "$s/measure.mjs" working
node "$s/measure.mjs" rollback
cmp "$s/working.tsv" "$s/before.tsv"
cmp "$s/rollback.tsv" "$s/before.tsv"
set +e
time npm run hostcheck -- --skip-build --strict --dist "$s/site" --record "$s/hostcheck.json"
h=$?
set -e
echo hostcheckExit=$h
TZ=America/Boise date -Is
node "$s/measure.mjs" after
cmp "$s/before.tsv" "$s/after.tsv"
cmp "$s/before.json" "$s/after.json"
diff -qr "$s/rollback" "$s/site"
diff -qr out/work/play/site "$s/site"
git status -sb
test -z "$(git status --porcelain)"
sha256sum "$s"/{before,after,rollback,working}.tsv "$s"/{build,dist.stamp,hostcheck}.json
df -B1 .
exit "$h"
