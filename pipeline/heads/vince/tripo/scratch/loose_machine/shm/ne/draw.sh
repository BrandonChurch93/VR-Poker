#!/usr/bin/env bash
W=/dev/shm/vh/lcp
one() { pair=$1; tier=$2; n=$3; shift 3; (cd /dev/shm/vh/g2 && node pipeline/mouth/laugh_cut.mjs --tier $tier --head /dev/shm/vh/pairs/$pair/vince-head.$tier.glb --faces laugh --line C6.21 --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out $W/$pair/$n "$@" > $W/$pair.$tier.$n.log 2>&1; echo "$pair $tier $n $?" >> $W/exits.txt); }
mkdir -p $W/ne
one ne film plain & one ne rough plain & wait
touch $W/ne.done
