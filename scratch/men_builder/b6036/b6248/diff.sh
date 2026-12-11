#!/bin/bash
# diff of the said lines of two prints of one file, time words struck
S=/dev/shm/men_builder-b6106/b6248; n=$1
f() { grep -a -E "MEASURED|^ +(✓|×|↓) |AssertionError|Error:|^ *Tests |FAIL " $S/$1.$n.raw.txt | sed -E 's/ [0-9]+ms$//; s/[0-9]+(\.[0-9]+)? ?ms( a [a-z]+)?//g; s/[0-9]+\.[0-9]+ s\b//g' ; }
diff <(f base) <(f road)
