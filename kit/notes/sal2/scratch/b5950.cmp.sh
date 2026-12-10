#!/bin/bash
# B5950 (2): each of the 17 browser readings of 10:26 to 11:33 AM beside its reading again: the count line, every row's name and state,
# and every printed number line of the file (lines without a time), line by line.
O=/tmp/k/b5906; N=/tmp/k/b5950/r
strip() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }
rows() { strip "$1" | grep -E "^ +(×|✓|↓) |^AssertionError|^\+   \"|^- |^\+ |^[A-Z][A-Z0-9_ ()]+[ :]" | grep -vE "^ +(Test Files|Tests|Start at|Duration)|^ RUN|^ FAIL" | sed -E 's/ +[0-9]+ms$//' ; }
cnt() { strip "$1" | grep -E '^ +Tests ' | tr -s ' '; }
while read k f rest; do
  n=$(basename $f .test.ts); if [ $k = build ]; then old=$O/o.$n.log; else old=$O/ob.$n.log; fi; new=$N/$k.$n.log
  rows $old > $N/c.old.$k.$n.txt; rows $new > $N/c.new.$k.$n.txt
  port=$(echo "$rest" | sed -E 's/.*ports seen: ([^|]*)\|.*/\1/')
  if cmp -s $N/c.old.$k.$n.txt $N/c.new.$k.$n.txt; then same="THE SAME ($(wc -l < $N/c.old.$k.$n.txt) lines read, $(grep -c '^ *×' $N/c.old.$k.$n.txt) red rows)"; else same="DIFFERS ($(diff $N/c.old.$k.$n.txt $N/c.new.$k.$n.txt | grep -c '^[<>]') lines)"; fi
  echo "$k $n | then:$(cnt $old) | again:$(cnt $new) | ports again: $port| $same"
done < /tmp/k/b5950/chain.rows.txt
