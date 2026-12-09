cd /tmp/gen/h19x
O=/tmp/gen/wr/follow/g31
L=$1
run() { s=$(date +%s); npx vitest run --project unit tests/$1.test.ts > $O/$1.log 2>&1; echo "$1 exit $? $(( $(date +%s)-s )) s (lane $L, ended $(TZ=America/Boise date +%T))" >> $O/times; }
if [ "$L" = A ]; then
  echo "lane $L START $(TZ=America/Boise date)" >> $O/times
  for t in men.laughsaid men.linewait men.laughbeats men.headdrawn men.reach men.wrists60 men.sip men.headturn men.lookstand men.actlaugh men.pacebefore men.secondturn scene.vince.actions scene.vince.body scene.vince.body-wholestep scene.vince.loading scene.donnie.body-wholestep; do run $t; done
  touch $O/A.done
elif [ "$L" = B ]; then
  echo "lane $L START $(TZ=America/Boise date)" >> $O/times
  for t in men.rowswhole men.cutclock men.moneyhand men.salglassbetween men.cuts men.laughcount; do run $t; done
  s=$(date +%s); npx vitest run --project unit --maxWorkers=1 tests/men.test.ts $(ls tests/men.*.test.ts | grep -vE "men\.(headturn|lookstand|wrists60|pacebefore|rowswhole|cuts|sip|reach|actlaugh|linewait|salholdstands|salglassbetween|sipcuts|cutclock|moneyhand|secondturn|headdrawn|laughsaid|laughbeats|laughcount)\.test") > $O/short.log 2>&1; echo "short exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
  run men.salholdstands
  touch $O/B.done
fi
if [ "$L" = C ]; then
  until [ -f $O/A.done ] && [ -f $O/B.done ]; do sleep 5; done; echo "lane C START $(TZ=America/Boise date)" >> $O/times
  run men.sipcuts
  s=$(date +%s); npx tsx src/scenes/men/sipyaw.tool.ts --check > $O/sipyaw.log 2>&1; echo "sipyaw exit $? $(( $(date +%s)-s )) s" >> $O/times
  s=$(date +%s); npx tsx src/scenes/men/headtable.tool.ts --check > $O/headtable.log 2>&1; echo "headtable exit $? $(( $(date +%s)-s )) s" >> $O/times
  s=$(date +%s); npx tsc --noEmit > $O/tsc.log 2>&1; echo "tsc exit $? $(( $(date +%s)-s )) s" >> $O/times
  echo "END $(TZ=America/Boise date)" >> $O/times
fi
