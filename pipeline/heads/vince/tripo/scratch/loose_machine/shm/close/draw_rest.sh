#!/usr/bin/env bash
# draw_rest.sh <film file> <work folder>: the parts' still of the film head at rest from the seat's eye (cam) and from the front laid by the face (faceFront), 1280 by 720
F=$1; W=$2; CAM=0,1.25,0.898,-0.827,1.26,0,13.3; export PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/dev/shm/vh/pylib
cd /home/user/workspace/VR-Poker && python3 -B pipeline/heads/vince/tripo/lip_crest_paint.py $F $W/film.paint.glb > $W/film.paint.log 2>&1 || { echo paintfail > $W/done; exit 2; }
(cd /dev/shm/vh/g2 && node pipeline/mouth/proofb29.mjs --man Vince --tiers film --views cam,faceFront --faces rest --head $W/film.paint.glb --preset hand.before-draw --w 1280 --h 720 --cam $CAM --out $W/paint > $W/paint.log 2>&1; echo "paint $?" >> $W/exits.txt)
touch $W/done
