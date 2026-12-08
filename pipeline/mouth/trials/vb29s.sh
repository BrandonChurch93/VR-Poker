#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vb29s.sh <tier> <head glb> <name>: vb29.sh's draw from the same eye at 26.3 degrees upright (the seat at 3x, B1821), stills in /tmp/mouth-proof/vb29/<name>seat/.
t=$1; g=$2; n=$3; O=/tmp/mouth-proof/vb29/${n}seat; mkdir -p $O
/tmp/mi/guard.sh || exit 1
echo "head $g blob $(git -C /home/user/workspace/VR-Poker hash-object $g | cut -c1-8)"
(cd /tmp/wt26 && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --head $g --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,26.3 --out $O > $O/log.$t.txt 2>&1) || echo "FAILED b29 seat $t"
ls -l $O/vince_${t}_cam_laugh.png | cut -c1-120
