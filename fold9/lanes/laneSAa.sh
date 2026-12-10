#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before stampall seeds 3,2" >> $W/times
cp $W/zz_stampall.test.ts tests/zz_stampall_a.test.ts
S=$(date +%s)
SEEDS=3,2 npx vitest run --project unit tests/zz_stampall_a.test.ts 2>&1 | gzip -9 > $W/stampall.a.log.gz; E=${PIPESTATUS[0]}
rm -f tests/zz_stampall_a.test.ts
echo "stampall TIP (h19z, bfa3d3fa) seeds 3,2 exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
touch $W/stampall.a.done
