#!/usr/bin/env bash
W=/dev/shm/vh/pt/trial; P=/dev/shm/vh/pairs/pt; CAM=0,1.25,0.898,-0.827,1.26,0,13.3; mkdir -p $W/flat $W/plain
(cd /dev/shm/vh/g2 && node pipeline/mouth/laugh_cut.mjs --tier film --head $P/vince-head.film.glb --faces laugh --line C6.21 --preset hand.before-draw --w 1280 --h 720 --cam $CAM --out $W/flat --cut flat > $W/flat.log 2>&1; echo "flat $?" >> $W/exits.txt) &
(cd /dev/shm/vh/g2 && node pipeline/mouth/laugh_cut.mjs --tier film --head $P/vince-head.film.glb --faces laugh --line C6.21 --preset hand.before-draw --w 1280 --h 720 --cam $CAM --out $W/plain > $W/plain.log 2>&1; echo "plain $?" >> $W/exits.txt) &
wait; touch $W/done
