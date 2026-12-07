#!/bin/bash
# probe.sh TAG [BODYDIR]: the four poses and the level one, stills and dumps, both tiers one after the other (rough then film)
cd /home/user/workspace/VR-Poker
TAG=$1; BD=$2; O=/tmp/gen/ring/$TAG; mkdir -p $O
L='{"you":[24.39,2.66,5.7],"sal":[-20.64,0.6,0],"cards":[0,0,0]}'
for t in ${TIERS:-rough film}; do
  B=""; [ -n "$BD" ] && B="--body $BD/donnie-body.$t.glb"
  node /tmp/gen/ring/probe.mjs --root . --tier $t --head public/assets/men/donnie-head.$t.glb $B --stills rest,laugh,you,sal,cards --looks "$L" --dumps --nolaughs --port $([ $t = film ] && echo 5461 || echo 5463) --out $O > $O/$t.log 2>&1
  echo "DONE $t $(tail -c 300 $O/$t.log | tr '\n' ' ' | cut -c1-200)" >> $O/run.log
done
echo ENDRUN >> $O/run.log
