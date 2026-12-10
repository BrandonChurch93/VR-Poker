#!/bin/bash
# SCRATCH l8_read.sh <label> <film glb>: B5952 (3). The film file is laid into the run tree at the joined tip (working tree alone, never committed),
# the mouth-inside file is run once for its px line, then the bars' files each alone by t2_rows.sh; the file is put back and the tree's stray count printed.
n=$1; G=$2; W=/tmp/wtJ; O=/tmp/l8; rm -f $O/$n.read.done; cd $W || exit 1; export GIT_NO_LAZY_FETCH=1
[ "$(git rev-parse HEAD)" = 3d532969e4cbbdee711ac2e2ff9962a75e84be64 ] && [ "$(git status --short | wc -l)" = 0 ] || { echo "tree not at the tip at rest" > $O/$n.read.out; echo stop > $O/$n.read.done; exit 1; }
cp $G public/assets/men/donnie-head.film.glb
cp $O/l8.fit.json pipeline/mouth/fit/donnie.json; cp $O/tool/fit_mouth.py pipeline/mouth/fit_mouth.py; cp $O/$n.film.json pipeline/mouth/built/donnie.film.json; cp $O/$n.nodes.json pipeline/mouth/built/donnie.film.nodes.json
echo "$n laid $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8); disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O/$n.read.out
timeout 300 npx vitest run tests/scene.donnie.mouth-inside.test.ts --project unit > $O/$n.mi.log 2>&1; echo "mouth-inside exit $?" >> $O/$n.read.out
bash /tmp/t2d/t2_rows.sh l8$n scene.donnie.mouth-inside scene.donnie.mouth-reach scene.donnie.mouth-rim scene.donnie.mouth-rows scene.donnie.mouth-tongue-width scene.donnie.mouth-neck scene.donnie.mouth-tone mouth.bake faces.donnie-laugh-mouth faces.donnie-chin scene.men.holds ui.portraits join.portraits
echo "laid: $(git status --short | tr "\n" " ")" >> $O/$n.read.out
git checkout -q -- public/assets/men/donnie-head.film.glb pipeline/mouth/fit/donnie.json pipeline/mouth/fit_mouth.py pipeline/mouth/built/donnie.film.json pipeline/mouth/built/donnie.film.nodes.json
echo "put back $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8); stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $O/$n.read.out; echo done > $O/$n.read.done
