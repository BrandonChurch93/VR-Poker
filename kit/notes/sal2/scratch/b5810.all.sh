#!/bin/bash
# all.sh: B5810 (1): the one draw on 47016648 (what the joiner merged as Z124), rough then film; one page at a time, 10 s between
cd /home/user/workspace/vr; D=/tmp/k/b5810
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
: > $D/state
c=47016648d340fbd4333409e8fef1294207bc02a2
git checkout -q --detach $c || { echo "CHECKOUT FAILED $c" >> $D/state; exit 1; }
echo "START rough HEAD $(git rev-parse --short HEAD) status $(git status --short | wc -l) $(now)" >> $D/state
LENS=all HIDE_LENS=1 timeout 600 node $D/foot.mjs $D/rough rough > $D/rough.log 2>&1
echo "EXIT $? rough $(now)" >> $D/state
if grep -q "stills;" $D/rough.log; then
  sleep 10
  echo "START film $(now)" >> $D/state
  LENS=mid timeout 1500 node $D/foot.mjs $D/film film > $D/film.log 2>&1
  echo "EXIT $? film $(now)" >> $D/state
fi
git checkout -q agent/sal2-wrist-trial; echo "BACK $(git rev-parse HEAD) status $(git status --short | wc -l) $(now)" >> $D/state
echo ALLDONE >> $D/state
