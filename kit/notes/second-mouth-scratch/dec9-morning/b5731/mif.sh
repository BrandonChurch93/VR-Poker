#!/bin/bash
# SCRATCH mif.sh <tag> <film glb> (B5736, bar (viii)): tests/scene.donnie.mouth-inside read alone in the unit project in /tmp/wtJ at bcbbbe7c with the film head file named laid over
# public/assets/men/donnie-head.film.glb for that run alone, put back by git checkout; no build. Log /tmp/s111/mi.<tag>.log. wtJ put back at 4afd7ee6e. ONE run at a time.
D=/tmp/s111; rm -f $D/mi.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; tag=$1; G=$2
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $D/mi.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/mi.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/mi.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/mi.done; exit 1; }
[ "$G" != "-" ] && cp "$G" public/assets/men/donnie-head.film.glb
echo "$tag tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(T)" >> $D/mi.prog
S0=$(date +%s); timeout 300 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/mi.$tag.log
echo "$tag: $(rg -m1 ' Tests ' $D/mi.$tag.log) in $(( $(date +%s) - S0 )) s | $(rg '^AssertionError' $D/mi.$tag.log | cut -c1-170 | tr '\n' '|') $(T)" >> $D/mi.prog
git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL wtJ $(git rev-parse --short HEAD) stray $(git status --short | wc -l) $(T)" > $D/mi.done
