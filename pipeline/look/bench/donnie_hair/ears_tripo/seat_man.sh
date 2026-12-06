#!/bin/sh
# Stills of one file of one man for the sheets of B1184 (3): the head from the seat at 3x (at rest and by the game's own turns), each ear from the side at 6x.
#   sh seat_man.sh <man: donnie|vince|sal> <tag> <frames key> <--file head.glb | --hisArrays folder --hisLeastY y>
# EARVIEWS=side:0:0,toDonnie:29.05:-0.85,... gives the ear stills with the head turned as well (B1299 (2)(ii): at rest and at the game's two turns).
# The seat (the player's eye from the man's head, in the man's own axes, m), the turns (the faces' owner's numbers, total yaw to his left and pitch down, deg),
# the point between his eyes (his file's units) and the boxes (mm, the head mesh's frame) are each man's own. Stills go to ${ST:-/tmp/earp/st/<man>}.
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"; T=pipeline/look/bench/donnie_hair/ears_tripo; man=$1; tag=$2; key=$3; shift 3
case $man in
  donnie) EYE=-0.0012,0.51888,0.2268; SEAT=0.898,-0.02,0.857; SIDE=1.241,-0.02,0; ROOT=0,0,0.072; VIEWS=rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85; HEAD=-135,-190,-215,135,185,125; EL=60,-82,-180,132,32,-92; ER=-132,-82,-180,-60,32,-92;;
  vince)  EYE=0.0,0.6083,0.2166; SEAT=-0.898,-0.05,0.859; SIDE=1.244,-0.05,0; ROOT=0,0,0.10773; VIEWS=rest:0:0,toPlayer:-30.04:1.38,toSal:29.10:1.70; HEAD=-140,-200,-245,140,190,100; EL=62,-86,-172,140,26,-90; ER=-140,-86,-172,-62,26,-90;;
  sal)    EYE=${SAL_EYE}; SEAT=0,0.01,1.757; SIDE=1.757,0.01,0; ROOT=0,0,0; VIEWS=rest:0:0,toDonnie:29.05:-0.85,toVince:-29.10:-1.70; HEAD=${SAL_HEAD}; EL=${SAL_EL}; ER=${SAL_ER};;
esac
OUT=${ST:-/tmp/earp/st/$man}; B=".tools/blender/blender -b --python $T/ear_seat.py --"; C="--frames ${FRAMES:-/tmp/tripo/hair/b1111/frames.json} --key $key --eye $EYE --root $ROOT --out $OUT"
[ "${ONLY:-seat}" = seat ] && $B "$@" $C --tag $tag.seat --times 3 --seat $SEAT --views $VIEWS --box $HEAD 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-200
[ "${ONLY:-earL}" = earL ] && $B "$@" $C --tag $tag.earL --times 6 --seat $SIDE --views ${EARVIEWS:-side:0:0} --box $EL 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-200
[ "${ONLY:-earR}" = earR ] && $B "$@" $C --tag $tag.earR --times 6 --seat $SIDE --mirror 1 --views ${EARVIEWS:-side:0:0} --box $ER 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-200
