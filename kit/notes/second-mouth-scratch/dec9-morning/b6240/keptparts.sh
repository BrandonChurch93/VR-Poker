#!/bin/bash
# keptparts.sh: a read at rest of kept logs. Which prints of the page hold the parts' picture's own colours (not only codes)?
# It prints counts and the head of each such line; it writes nothing else.
# use: bash keptparts.sh log [log ...]
for L in "$@"; do
  echo "LOG $L ($(wc -l < "$L") lines)"
  echo "  lines that say \"parts' picture\": $(grep -c "parts' picture" "$L")"
  grep -o -E "\[mouth(page|hold)\][^:]{0,90}" "$L" | grep -i -E "parts" | sort | uniq -c | cut -c1-170 | head -14
  echo "  the hold's corner lines (what they hold of the parts' picture):"
  grep -o -E "the corner at the picture's (right|left): .{0,260}" "$L" | sort -u | cut -c1-330 | head -4
  echo "  px lists with a colour of the parts' picture (\"parts r g b\" or \"code q: n px at r,g,b\"):"
  grep -o -E "code [0-7]: [0-9]+ px at [0-9]+,[0-9]+,[0-9]+" "$L" | sort | uniq -c | head -6
  echo "  lines \"mouthpage SCRATCH\": $(grep -c 'mouthpage SCRATCH' "$L")"
done
