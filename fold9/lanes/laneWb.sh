#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before stampwhy seeds 1987" >> $W/times
cp $W/zz_stampwhy.test.ts tests/zz_stampwhy_b.test.ts
S=$(date +%s)
SEEDS=1987 npx vitest run --project unit tests/zz_stampwhy_b.test.ts > $W/stampwhy.b.log 2>&1; E=$?
rm -f tests/zz_stampwhy_b.test.ts
echo "stampwhy Vince TIP (h19z, bfa3d3fa) seeds 1987 exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
gzip -kf $W/stampwhy.b.log
touch $W/stampwhy.b.done
