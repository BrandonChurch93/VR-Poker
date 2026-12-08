#!/bin/bash
# the lids' look at his cards (frame 33) and the shut eye from the seat at 26.3 (rows of B1824 (1), (2)): the head file and its
# whole-ball counting copy (/dev/shm/rr3/held/wb.TIER.glb of held_look_lid_edge_draws.sh), drawn by seat_pair.mjs on the page tree
# /tmp/w/j2, SwiftShader as the readings were, or with a second word gl on the machine's own GL (folders and files then end .gl); then lid_edge.py --step 1.3 on the cards pair.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; TIER=${1:-rough}; DR=${2:-swiftshader}; X=; S=; [ "$DR" = gl ] && X="xvfb-run -a" && S=.gl; R=/dev/shm/rr3/cards; H=/dev/shm/rr3/held; cd $T || exit 1
echo "start $TIER $DR $(TZ=America/Boise date '+%-I:%M:%S %p') j2 differ $(git -C /tmp/w/j2 status --short | wc -l) skip-worktree $(git -C /tmp/w/j2 ls-files -v | grep -c '^S')" >> $R/log.txt
$X node seat_pair.mjs --drawer $DR --root /tmp/w/j2 --tier $TIER --port 4631 --out $R/cards.$TIER$S --heads named=$T/donnie-head.$TIER.glb,wb=$H/wb.$TIER.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $R/cards.$TIER$S.log 2>&1 < /dev/null
echo "cards exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt
$X node seat_pair.mjs --drawer $DR --root /tmp/w/j2 --tier $TIER --port 4631 --out $R/blink.$TIER$S --heads named=$T/donnie-head.$TIER.glb,wb=$H/wb.$TIER.glb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $R/blink.$TIER$S.log 2>&1 < /dev/null
echo "blink exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/log.txt
python3 -B lid_edge.py $R/cards.$TIER$S/named.$TIER.rest.png $R/cards.$TIER$S/wb.$TIER.rest.png --mark-report $H/wb.$TIER.json --step 1.3 --report $R/edge.$TIER$S.json > $R/edge.$TIER$S.log 2>&1; echo "edge exit $?" >> $R/log.txt
rm -rf $T/__pycache__; echo "done $TIER $DR" >> $R/log.txt
