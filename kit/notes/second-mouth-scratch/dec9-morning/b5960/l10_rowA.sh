#!/bin/bash
# SCRATCH l10_rowA.sh: line 6 by files. My test tests/scene.donnie.mouth-inside.test.ts as it lies on the base bcbbbe7c (unit project, no browser,
# no draw, no build), run once on the base's tree as it lies and once with the tip's rough head file 6d6ee6fb laid over the base's (working tree alone,
# never committed), for row A's line. The file is put back, the run tree returns to 4afd7ee6e, stray printed. Disk and memory first.
W=/tmp/wtJ; O=/tmp/l10; R=$O/rowA.out; rm -f $O/rowA.done; cd $W || exit 1; export GIT_NO_LAZY_FETCH=1
M=$(free -m | awk 'NR==2{print $7}'); D=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start disk $D memory $M $(TZ=America/Boise date '+%-I:%M:%S %p'); tree $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l)" > $R
[ $M -ge 1500 ] && [ $D -ge 3000 ] || { echo "STOPPED under a floor" >> $R; echo stop > $O/rowA.done; exit 1; }
[ "$(git rev-parse --short=9 HEAD)" = 4afd7ee6e ] && [ "$(git status --short | wc -l)" = 0 ] || { echo "tree not at rest" >> $R; echo stop > $O/rowA.done; exit 1; }
timeout 60 git checkout -q --detach bcbbbe7cec31e2bd19432646fd0917d77837c39b || { echo "no checkout" >> $R; echo stop > $O/rowA.done; exit 1; }
G=public/assets/men/donnie-head.rough.glb
echo "base tree $(git rev-parse --short=8 HEAD): rough $(sha256sum $G | cut -c1-8)" >> $R
timeout 300 npx vitest run tests/scene.donnie.mouth-inside.test.ts --project unit > $O/rowA.base.log 2>&1; echo "base exit $?" >> $R
cp /tmp/t2d/pair/two.rough.glb $G; echo "laid $(sha256sum $G | cut -c1-8): $(git status --short | tr '\n' ' ')" >> $R
timeout 300 npx vitest run tests/scene.donnie.mouth-inside.test.ts --project unit > $O/rowA.tip.log 2>&1; echo "tip's rough exit $?" >> $R
git checkout -q -- $G; echo "put back $(sha256sum $G | cut -c1-8)" >> $R
timeout 60 git checkout -q --detach 4afd7ee6e; echo "end tree $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l); disk $(df -m /tmp | awk 'NR==2{print $4}') memory $(free -m | awk 'NR==2{print $7}') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R; echo done > $O/rowA.done
