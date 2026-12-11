B=out/work/men/b6036
norm() { grep -a "MEASURED\|STATED\|UNKNOWN\|NOT MET\|MET" "$1" | sed -E 's/[0-9]+(\.[0-9]+)? ?(ms|s)\b/T/g; s/\x1b\[[0-9;]*m//g' | sort; }
tot=0; mv=0
for f in $(cat $B/m/order.short.txt); do
  tot=$((tot+1))
  norm $B/d/$f.raw.txt > $B/m/cmp.d.txt; norm $B/m/$f.raw.txt > $B/m/cmp.m.txt
  a=$(wc -l < $B/m/cmp.d.txt); b=$(wc -l < $B/m/cmp.m.txt)
  c=$(comm -3 $B/m/cmp.d.txt $B/m/cmp.m.txt | wc -l)
  if [ "$c" != "0" ]; then mv=$((mv+1)); echo "PRINT MOVED: $f | lines dbdcbcae $a, mend $b, lines not shared $c"; fi
done
echo "files $tot; files whose printed lines moved $mv"
rm -f $B/m/cmp.d.txt $B/m/cmp.m.txt
