#!/bin/bash
# SCRATCH q29.sh: (a) B3358: my tip's five unit files in /tmp/wtJ at ac1222c5 with the join's mended rough 64ea41dd (94874d68) laid -> /tmp/s69/rows_md.log, .json
# (b) B3368: tests/scene.donnie.mouth-inside with the lower row's trials L1 (lowerRowUpAtJawOpenMm 11) and L2 (10) laid, both tiers, at headShare 0.8 and 0.6 -> /tmp/s69/hs_<L>_<share>.log
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143; rm -f /tmp/s69/q29.done; cd /tmp/wtJ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/md/donnie-head.rough.glb public/assets/men/donnie-head.rough.glb
echo "tree $(git rev-parse HEAD) rough laid $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/rows_md.log
npx vitest run --project unit tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-speech.test.ts tests/scene.donnie.mouth-neck.test.ts --reporter=default --reporter=json --outputFile=/tmp/s69/rows_md.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> /tmp/s69/rows_md.log
echo "A $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/q29.prog
git checkout -q -- .
until [ -s /tmp/hd/L2.film.glb ] && ! pgrep -f build2.sh >/dev/null; do sleep 2; done
for L in L1 L2; do for hs in 0.8 0.6; do
  git checkout -q -- . ; cp /tmp/hd/$L.rough.glb public/assets/men/donnie-head.rough.glb; cp /tmp/hd/$L.film.glb public/assets/men/donnie-head.film.glb
  python3 - $hs <<'P'
import re, sys
p='config/showcase.json'; s=open(p).read()
s2, n1 = re.subn(r'("headShare"\s*:\s*)[0-9.]+', r'\g<1>'+sys.argv[1], s); assert n1 == 1; open(p, 'w').write(s2)
P
  echo "tree $(git rev-parse HEAD) $L rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/hs_${L}_$hs.log
  npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rows.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> /tmp/s69/hs_${L}_$hs.log
done; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "RDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/q29.done
