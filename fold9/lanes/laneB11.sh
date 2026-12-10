#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before stamptick" >> $W/times
cp $W/zz_stamptick.test.ts tests/zz_stamptick.test.ts
S=$(date +%s)
npx vitest run --project unit tests/zz_stamptick.test.ts > $W/stamptick.log 2>&1; E=$?
rm -f tests/zz_stamptick.test.ts
echo "stamptick Vince TIP (h19z, bfa3d3fa) exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
gzip -kf $W/stamptick.log
touch $W/stamptick.done
