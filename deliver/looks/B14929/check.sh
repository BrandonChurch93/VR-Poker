#!/usr/bin/env bash
# Invoke from the root of a clean detached tree, passing a fresh log name,
# expected seconds and the exact command. B14929_OUT is outside every tree.
set -euo pipefail
export TZ=America/Boise NO_COLOR=1 VRPOKER_AGENT=sal_input_referee
: "${B14929_OUT:?}" "${VRPOKER_REFERENCE_COPY:?}" "${EXPECTED_TREE:?}"
name=$1; estimate=$2; shift 2
log="$B14929_OUT/$name.log"
[[ "$name" =~ ^[a-zA-Z0-9._-]+$ && ! -e "$log" && "$estimate" =~ ^[0-9]+$ ]]
check() {
  test "$(git rev-parse HEAD)" = c7b76b5f02d38d0390f1b47365a909325e90fa76
  test "$(git show -s --format=%P HEAD)" = 802f114e207b3ee382032ad9355de4de2dd112cf
  test "$EXPECTED_TREE" = 6ab437634d7f057d3e702de812cf3728d9702368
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
  limit=$((2*estimate))
  available=$(( $(date -d '2026-12-20 17:13:00' +%s) - $(date +%s) ))
  (( available > 0 ))
  if (( available < limit )); then limit=$available; fi
  timeout -k 10 "$limit" "$@" || rc=$?
  echo "exit=$rc elapsed=$((SECONDS-started))s"
  date -Iseconds
  check after
  exit "$rc"
} 2>&1 | tee "$log"
