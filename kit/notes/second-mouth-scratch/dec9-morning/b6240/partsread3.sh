#!/bin/bash
# partsread3.sh: a read at rest of kept prints. It prints what colours the parts' picture held, by code; it writes nothing else.
# use: bash partsread3.sh log [log ...]
for L in "$@"; do
  echo "LOG $L"
  echo " the test's own 'code q: n px at r,g,b' prints (each once, with how often):"
  grep -o -E 'code [0-7]: [0-9]+ px at [0-9]+,[0-9]+,[0-9]+' "$L" | sort | uniq -c | sort -k3,3n | head -40
  echo " lines of the log that name a tone step:"
  grep -o -i -E '.{60}(ACES|toneMapping|tone mapping|tone step).{60}' "$L" | sort -u | head -5
done
echo "THE TEST'S COPY, lines that name a tone step:"
grep -n -i -E 'ACES|toneMapping|tone mapping|toneMapped' /tmp/l41/mouthpage.ts | cut -c1-240 | head -12
