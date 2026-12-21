#!/usr/bin/env bash
set -eu
export TZ=America/Boise GIT_NO_LAZY_FETCH=1
: "${VRPOKER_REFERENCE_COPY:?Set detached verified folder}"
test "$(git rev-parse HEAD)" = 99852cea494cc8643517859340c9c6b13539765f
test -z "$(git status --porcelain)"
test ! -e references/approved
test -d ../out
test ! -e ../out/B16534-vitest.log
echo "Estimate 300s, cap 600s; minimum 5 GiB plus 1 GiB growth"
df -B1 .
test "$(df -B1 --output=avail . | tail -1)" -gt 6442450944
date -Ins
rc=0
timeout 600s npm test -- tests/hands.b12367-shop.test.ts >../out/B16534-vitest.log 2>&1 || rc=$?
date -Ins
echo "exit=$rc"
exit "$rc"
