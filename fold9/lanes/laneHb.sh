#!/bin/bash
cd /tmp/gen/h19z || exit 1
W=/tmp/gen/wr/fold9
echo "free MB $(df -m /tmp | tail -n 1 | awk '{print $4}') before nearhold Vince seed 1987" >> $W/times
cp $W/zz_nearback.test.ts tests/zz_nearhold_b.test.ts
S=$(date +%s)
FORMS="H1:c:-3,-1.5;H2:c:-3,-2,-1;H3:c:-2.5,-1.25;H4:c:-3.5,-2.3,-1.2;H5:c:-2.2;H6:c:-2.5;H7:c:-4,-2.7,-1.3;H8:c:-3,-1.5,-0.5;H9:c:-2.7,-1.4" MAN=Vince SEED=1987 npx vitest run --project unit tests/zz_nearhold_b.test.ts > $W/nearhold.s1987.log 2>&1; E=$?
rm -f tests/zz_nearhold_b.test.ts
echo "nearhold Vince TIP (h19z, bfa3d3fa) seed 1987 exit $E $(( $(date +%s) - S )) s (two lanes, ended $(TZ=America/Boise date +%H:%M:%S))" >> $W/times
gzip -kf $W/nearhold.s1987.log
touch $W/nearhold.s1987.done
