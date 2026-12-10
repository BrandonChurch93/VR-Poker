#!/bin/bash
# SCRATCH mi.sh <tag>:<commit>:<rough glb or -> ... (B5594 (4), the print of row A): tests/scene.donnie.mouth-inside read alone in the unit project in /tmp/wtJ at each commit, the whole file (its rows are few and draw nothing);
# the log to /tmp/s105/mi.<tag>.log. A rough head file named after the second colon is laid over public/assets/men/donnie-head.rough.glb for that run alone and put back by git checkout; no build. wtJ put back at 4afd7ee6e. ONE run at a time.
D=/tmp/s106; P=$D/mi.prog; rm -f $D/mi.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" >> $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/mi.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/mi.done; exit 1; }
cd /tmp/wtJ
for cell in "$@"; do tag=${cell%%:*}; r=${cell#*:}; C=${r%%:*}; G=${r#*:}
  git checkout -q --detach $C || { echo "NOCHECKOUT $tag" >> $P; continue; }
  [ "$G" != "-" ] && cp "$G" public/assets/men/donnie-head.rough.glb
  echo "$tag tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) test file blob $(git rev-parse HEAD:tests/scene.donnie.mouth-inside.test.ts | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(T)" >> $P
  S0=$(date +%s); timeout 300 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/mi.$tag.log
  echo "$tag: $(rg -m1 ' Tests ' $D/mi.$tag.log) in $(( $(date +%s) - S0 )) s | $(rg '^AssertionError' $D/mi.$tag.log | cut -c1-170 | tr '\n' '|') $(T)" >> $P
  git checkout -q -- . 
done
git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL wtJ $(git rev-parse --short HEAD) stray $(git status --short | wc -l) $(T)" > $D/mi.done
