#!/bin/bash
# SCRATCH run.sh: my command lines come in on stdin. A line that holds a process substitution (a less-than or greater-than sign right before an opening bracket)
# is REFUSED before bash reads it; else the lines are run by bash.
f=$(mktemp /tmp/g1/cmd.XXXXXX); cat > "$f"
if grep -nE '[<>]\(' "$f" | cut -c1-120 >&2; grep -qE '[<>]\(' "$f"; then echo "REFUSED by run.sh: process substitution; nothing was run" >&2; rm -f "$f"; exit 97; fi
bash "$f"; rc=$?; rm -f "$f"; exit $rc
