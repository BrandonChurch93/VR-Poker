#!/usr/bin/env bash
# Invoke from the root of a clean detached tree, passing a fresh log name,
# expected seconds and the exact command. B14902_OUT is outside every tree.
set -euo pipefail
export TZ=America/Boise NO_COLOR=1 VRPOKER_AGENT=sal_input_referee
: "${B14902_OUT:?}" "${VRPOKER_REFERENCE_COPY:?}" "${EXPECTED_TREE:?}"
name=$1; estimate=$2; shift 2
log="$B14902_OUT/$name.log"
[[ "$name" =~ ^[a-zA-Z0-9._-]+$ && ! -e "$log" && "$estimate" =~ ^[0-9]+$ ]]
check() {
  test "$(git rev-parse HEAD)" = 07fddeca7cceacc0bdf84c825ecbef0f880dc967
  test "$(git show -s --format=%P HEAD)" = adaafe086ec83c30106bc2bd70d88ce3fe885ba3
  test "$EXPECTED_TREE" = 6558cc81396c505f5fa04a864d5effa230dda070
  test "$(git rev-parse HEAD^{tree})" = "$EXPECTED_TREE"
  test -z "$(git status --porcelain)"
  echo "CLEAN $1"
}
{
  date -Iseconds
  git rev-parse HEAD HEAD^{tree}
  check before
  df -B1 .
  test "$(df -B1 --output=avail . | tail -1)" -ge 5368709120
  echo "Estimate $estimate seconds, cutoff $((2*estimate)) seconds"
  printf '%q ' "$@"; echo
  started=$SECONDS
  rc=0
  timeout -k 10 "$((2*estimate))" "$@" || rc=$?
  echo "exit=$rc elapsed=$((SECONDS-started))s"
  date -Iseconds
  check after
  exit "$rc"
} 2>&1 | tee "$log"
