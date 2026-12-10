#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before discardd seeds 1987" >> $W/times
cp $W/zz_discardd.test.ts tests/zz_discardd_b.test.ts
S=$(date +%s)
SEEDS=1987 npx vitest run --project unit tests/zz_discardd_b.test.ts 2>&1 | gzip -9 > $W/discardd.b.log.gz; E=${PIPESTATUS[0]}
rm -f tests/zz_discardd_b.test.ts
echo "discardd TIP (h19z, bfa3d3fa) seeds 1987 exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
touch $W/discardd.b.done
