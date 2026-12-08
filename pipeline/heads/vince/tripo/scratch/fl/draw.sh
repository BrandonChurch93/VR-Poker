#!/bin/bash
# draw.sh <tier> <head glb> <name>: the mouth's builder's still (vb29.sh's command) over merge 31 in /tmp/vh/join
t=$1; g=$2; n=$3; O=/tmp/vh/fl/$n; mkdir -p $O
(cd /tmp/vh/join && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $g --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out $O > $O/log.$t.txt 2>&1); echo $? > $O/$t.done
