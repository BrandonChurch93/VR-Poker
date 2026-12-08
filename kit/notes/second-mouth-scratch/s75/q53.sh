#!/bin/bash
# SCRATCH q53.sh (after q52; B3588 (2): the trace is read first, f6 is dropped by it): one film trial on f5: f7 = the right end's fromMm 17 to 13. The page's 13 film rows at 0.8 from his face's front, file of 3b8ee27f ALSO f8 (first): f5 with upperRowWideIn.film.mouthSmileLeft 1.19 to 1.13, the knob that sets how far out the row stands at the laugh on the picture right side
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q53.done /tmp/s75/q53.prog; exec > /tmp/s75/q53.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q53.prog; }
until [ -s /tmp/s75/q52.done ]; do sleep 3; done
[ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q53.done; exit 1; }
bash /tmp/don/build2.sh f8 film /tmp/don/t18/f8.fit.json > /tmp/s75/f8.build 2>&1; bash /tmp/don/build2.sh f7 film /tmp/don/t18/f7.fit.json > /tmp/s75/f7.build 2>&1; P built
for n in f8 f7; do rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/$n.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_${n}F08.log tests/world.donnie.mouthpage -t film; P ${n}F08; done
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q53.done
