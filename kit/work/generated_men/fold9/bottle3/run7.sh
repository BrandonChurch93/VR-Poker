#!/bin/bash
O=/tmp/gen/wr/fold9/bottle3; export GIT_NO_LAZY_FETCH=1
cd /tmp/gen/h19z || exit 1
for seed in $1; do for k in Da Db; do
  L="$(grep "^S$seed " $O/offs.$k.txt)"; TO=$(echo "$L" | cut -d' ' -f3); WIN=$(echo "$L" | cut -d' ' -f5); OFF=$(echo "$L" | cut -d' ' -f7)
  echo "free MB $(df -m /tmp | tail -1 | awk '{print $4}') before bottle seed $seed $k" >> $O/times
  cp /tmp/gen/wr/fold8/bottle2/zz_bottle6.test.ts tests/zz_bottle7_$seed.test.ts.tmp~ && mv -f tests/zz_bottle7_$seed.test.ts.tmp~ tests/zz_bottle7_$seed.test.ts
  s=$(date +%s)
  B_SEED=$seed B_FROM=0 B_TO=$TO B_WIN="$WIN" B_OFF="$OFF" B_OUT=$O/out.s$seed.$k.txt npx vitest run --project unit tests/zz_bottle7_$seed.test.ts > $O/run.s$seed.$k.log 2>&1
  echo "h19z (1713e7ab) bottle by sum seed $seed $k exit $? $(( $(date +%s)-s )) s (two lanes, ended $(TZ=America/Boise date +%T))" >> $O/times
  rm -f tests/zz_bottle7_$seed.test.ts
done; done
touch $O/done.$2
