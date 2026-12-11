#!/bin/bash
# diff of every line of two prints of one file, time words struck (ms, s, Start at, Duration)
S=/dev/shm/men_builder-b6106/b6248; n=$1
f() { grep -a -v -E "^ *(Start at|Duration) " $S/$1.$n.raw.txt | sed -E 's/ +[0-9]+ms$//; s/[0-9]+(\.[0-9]+)? ?ms\b//g; s/\b[0-9]+\.[0-9]+ s\b//g' ; }
diff <(f base) <(f road)
