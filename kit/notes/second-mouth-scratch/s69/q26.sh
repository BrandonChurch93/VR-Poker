#!/bin/bash
# SCRATCH q26.sh (B3368): tests/scene.donnie.mouth-inside in the unit project in /tmp/wtJ at ac1222c5, four times: the config as it is (headShare 0.6, yaw 22),
# headShare 0.8 alone, yaw 10 alone, both (the faces' b0fb0ddf) -> /tmp/s69/hs_<name>.log, .json; the config is put back after
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143; rm -f /tmp/s69/q26.done; cd /tmp/wtJ; git checkout -q --detach $C || exit 1
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
for v in base:0.6:22 share:0.8:22 yaw:0.6:10 both:0.8:10; do n=${v%%:*}; r=${v#*:}; hs=${r%%:*}; yw=${r#*:}
  git checkout -q -- config/showcase.json
  python3 - $hs $yw <<'P'
import re, sys
p='config/showcase.json'; s=open(p).read(); hs, yw = sys.argv[1:3]
s2, n1 = re.subn(r'("headShare"\s*:\s*)[0-9.]+', r'\g<1>'+hs, s)
s3, n2 = re.subn(r'("eyeComfortDegrees"\s*:\s*\{[^}]*?"yaw"\s*:\s*)[0-9.]+', r'\g<1>'+yw, s2)
assert n1 == 1 and n2 == 1, (n1, n2); open(p, 'w').write(s3)
P
  echo "tree $(git rev-parse HEAD) config $n: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) $(rg -o '"eyeComfortDegrees"\s*:\s*\{[^}]*\}' config/showcase.json | tr -d '\n' | cut -c1-120) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/hs_$n.log
  npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts --reporter=default --reporter=json --outputFile=/tmp/s69/hs_$n.json 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' >> /tmp/s69/hs_$n.log
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "RDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/q26.done
