#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before nearback Vince seed 1987" >> $W/times
cp $W/zz_nearback.test.ts tests/zz_nearback_b.test.ts
S=$(date +%s)
FORMS="B5:c:-0.5;B10:c:-1;B15:c:-1.5;B20:c:-2;B30:c:-3;B40:c:-4;L3:y:0.3;L5:y:0.5;L8:y:0.8;L10:y:1;L15:y:1.5;L20:y:2" MAN=Vince SEED=1987 npx vitest run --project unit tests/zz_nearback_b.test.ts > $W/nearback.s1987.log 2>&1; E=$?
rm -f tests/zz_nearback_b.test.ts
echo "nearback Vince TIP (h19z, bfa3d3fa) seed 1987 exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
gzip -kf $W/nearback.s1987.log
touch $W/nearback.s1987.done
