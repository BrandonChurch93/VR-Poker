#!/bin/bash
# SCRATCH tipread.sh: B5287 (3). Read 1: the line's tip 4e2fcf666 as it stands, its own files of tests/scene.donnie.mouth-*.
# Read 2: the branch b218fa995 with ONE file laid over as scratch, the line's standing film file db9ba1f1 in place of d7dfe83a: the branch's own rows over the line's film file.
# Nothing committed; wtJ put back.
TIP=4e2fcf6663e0f87a4421a730f3e42c16102d1e15; C=b218fa99526b99bd26d11124823bbf32d96976d5; D=/tmp/s93; L=$D/tipread.log; rm -f $D/tipread.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/tipread.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
R(){ # $1 commit, $2 name, $3 film file to lay or ""
  cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $1 || { echo "NOCHECKOUT $2" >> $L; return 1; }
  git -C /home/user/workspace/vr-poker archive $1 pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
  [ -n "$3" ] && cp $3 public/assets/men/donnie-head.film.glb
  echo "$2: tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
  timeout 900 npx vitest run --project unit tests/scene.donnie.mouth-*.test.ts tests/scene.men.holds.test.ts --reporter=default --reporter=json --outputFile.json=$D/tipread.$2.json 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/tipread.$2.out
  echo "$2: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/tipread.$2.out) $(rg -m1 'Duration' $D/tipread.$2.out | cut -c1-30) $(T)" >> $L; }
R $TIP tip ""
R $C branchRowsLineFilm /tmp/pit/line.film.glb
back; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/tipread.done
