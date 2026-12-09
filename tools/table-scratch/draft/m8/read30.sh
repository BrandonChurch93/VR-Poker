#!/bin/bash
# $1 = label; runs in /tmp/wt2
cd /tmp/wt2
out=/tmp/draft/m8/read30_$1.txt; rm -f $out
for i in $(seq 1 30); do
  f=/tmp/draft/m8/r30_$1_$i.txt
  npx vitest run --project unit tests/table.steady-alloc.test.ts -t "lack makes no list" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $f
  mb=$(rg -o "^ZZL own [0-9.]+" $f | head -1 | cut -d' ' -f3)
  inpass=$(awk '/^ZZPASS begin/{f=1} /^ZZPASS end/{f=0} f' $f)
  sc=$(echo "$inpass" | rg -c "Scavenge" ); mc=$(echo "$inpass" | rg -c "Mark-Compact")
  mk=$(echo "$inpass" | rg -c "marking 0x[0-9a-f]+ <JSFunction lack ")
  made=$(rg -c "^\[completed optimizing 0x[0-9a-f]+ <JSFunction lack " $f)
  th=$(rg -o "reason: [a-zA-Z ]+\): begin. deoptimizing 0x[0-9a-f]+ <JSFunction lack .*bytecode offset [0-9]+" $f | sed -E 's/reason: //; s/\): begin.*bytecode offset/ @/' | tr '\n' ';')
  echo "$i MB ${mb} | scavenges in pass ${sc:-0} | full collections in pass ${mc:-0} | lack made fast ${made:-0} | thrown away: ${th:-none} | asked to be made fast again inside the pass ${mk:-0}" >> $out
done
echo done >> $out
