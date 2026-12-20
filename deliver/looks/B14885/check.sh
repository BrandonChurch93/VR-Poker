#!/usr/bin/env bash
# Run from the clean candidate root. Save no receipt outside this proof directory.
set -euo pipefail
dest=$(dirname "$(realpath "$0")")
name=$1
estimate=$2
shift 2
export VRPOKER_REFERENCE_COPY="$PWD/out/work/refs"
test ! -e "$dest/$name.log"
{
  date -u
  echo "estimate ${estimate}s cap $((2*estimate))s; $*"
  git rev-parse HEAD HEAD^{tree}
  test "$(git rev-parse HEAD)" = "$(head -1 "$dest/candidate.txt")"
  git status --porcelain
  test -z "$(git status --porcelain)"
  df -k .
  test "$(df -k . | tail -1 | awk '{print $4}')" -gt 5242880
  code=0
  timeout --kill-after=3 "$((2*estimate))s" "$@" || code=$?
  echo "EXIT=$code"
  date -u
  git status --porcelain
  test -z "$(git status --porcelain)"
  echo 'clean after'
  exit "$code"
} 2>&1 | tee "$dest/$name.log"
