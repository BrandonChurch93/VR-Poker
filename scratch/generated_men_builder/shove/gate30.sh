# gate30.sh: on h19x (M5 fabce558): B446's three ALONE one after another (timed), then two lanes: glassnight (cap 1,500 s) beside siplooks then clipsteps.
cd /tmp/gen/h19x
O=/tmp/gen/wr/shove/g30
echo "START $(TZ=America/Boise date)" >> $O/times
for t in table.dealjoin shop.economy-stress hands.playthrough; do s=$(date +%s); npx vitest run --project unit tests/$t.test.ts > $O/$t.log 2>&1; echo "$t exit $? $(( $(date +%s)-s )) s (alone, ended $(TZ=America/Boise date +%T))" >> $O/times; done
( s=$(date +%s); timeout 1500 npx tsx src/scenes/men/glassnight.tool.ts --check > $O/glassnight.log 2>&1; echo "glassnight exit $? $(( $(date +%s)-s )) s (beside siplooks/clipsteps, ended $(TZ=America/Boise date +%T))" >> $O/times; touch $O/G.done ) &
( s=$(date +%s); npx tsx src/scenes/men/siplooks.tool.ts --check > $O/siplooks.log 2>&1; echo "siplooks exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
  s=$(date +%s); npx tsx src/scenes/men/clipsteps.tool.ts --check > $O/clipsteps.log 2>&1; echo "clipsteps exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times; touch $O/S.done ) &
wait
echo "END $(TZ=America/Boise date)" >> $O/times; touch $O/END
