B=out/work/men/b6036
n=0; same=0; diff=0; nod=0
for f in $(cat $B/m/order.short.txt); do
  n=$((n+1))
  m=$(grep "^$f END" $B/m/done.txt | sed 's/.*:  Tests/Tests/')
  d=$(grep "^$f END" $B/d/done.txt | sed 's/.*:  Tests/Tests/')
  if [ -z "$d" ]; then nod=$((nod+1)); echo "NO OLD LINE in d/done.txt: $f | mend: $m"; continue; fi
  if [ "$m" = "$d" ]; then same=$((same+1)); else diff=$((diff+1)); echo "TESTS LINE DIFFERS: $f | dbdcbcae: $d | mend: $m"; fi
done
echo "files $n; Tests line same $same; differs $diff; no old line $nod"
