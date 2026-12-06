#!/bin/sh
# $1 tag  $2 key  $3.. file args
cd /home/user/workspace/VR-Poker; T=pipeline/look/bench/donnie_hair/ears_tripo; tag=$1; key=$2; shift 2
B=".tools/blender/blender -b --python $T/ear_seat.py --"; C="--frames /tmp/tripo/hair/b1111/frames.json --key $key --eye -0.0012,0.51888,0.2268 --out /tmp/earp/st"
$B "$@" $C --tag $tag.seat --times 3 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 --box -135,-190,-215,135,185,125 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-300
$B "$@" $C --tag $tag.earL --times 6 --seat 1.241,-0.02,0 --views side:0:0 --box 60,-82,-180,132,32,-92 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-200
$B "$@" $C --tag $tag.earR --times 6 --seat 1.241,-0.02,0 --mirror 1 --views side:0:0 --box -132,-82,-180,-60,32,-92 2>&1 | grep -a 'DONE\|Error\|rror:' | cut -c1-200
