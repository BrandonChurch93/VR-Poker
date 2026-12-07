#!/usr/bin/env bash
# The count of things that fall by themselves through a standing thing (fall_count.ts beside this file).
#   bash pipeline/look/bench/table_tools/fall_count.sh [log file]
# Run from the repo's root. Copies fall_count.ts to tests/zz.fall-count.test.ts, runs that one file, takes the
# copy away again, and prints the FALL line. The whole log (one row for each throw) goes to the log file.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
LOG="${1:-/tmp/fall_count.log}"
COPY="tests/zz.fall-count.test.ts"
[ -e "$COPY" ] && { echo "fall_count.sh: $COPY is there already" >&2; exit 1; }
cp "$HERE/fall_count.ts" "$COPY"
trap 'rm -f "$COPY"' EXIT
npx vitest run --project unit "$COPY" > "$LOG" 2>&1 || { echo "fall_count.sh: the run failed, see $LOG" >&2; tail -5 "$LOG" >&2; exit 1; }
sed 's/\x1b\[[0-9;]*m//g' "$LOG" | grep '^FALL' | cut -c1-600
echo "fall_count.sh: the rows are in $LOG"
