#!/usr/bin/env bash
# one.sh <out file> <test file>...: each file alone, one line a file: name, exit, vitest's counts lines, seconds
cd /tmp/vh/join; OUT=$1; shift
for f in "$@"; do
  s=$(date +%s.%N); npx vitest run "$f" > /tmp/vh/pl/log.$(basename $f).txt 2>&1; e=$?; t=$(echo "$(date +%s.%N) - $s" | bc)
  L=/tmp/vh/pl/log.$(basename $f).txt
  echo "$f | exit $e | $(sed 's/\x1b\[[0-9;]*m//g' $L | rg '^\s*(Test Files|Tests)\s' | sed 's/^ *//; s/  */ /g' | tr '\n' ';') | $(printf '%.1f' $t) s" >> $OUT
done
