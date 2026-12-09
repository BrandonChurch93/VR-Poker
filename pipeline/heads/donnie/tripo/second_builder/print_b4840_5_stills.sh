#!/bin/bash
# print_b4840_5_stills.sh OUTDIR (B4840 (5)): the standing rough (fitted 6d6ee6fb) drawn as the faces' owner drew sheet m383's rough rows,
# by his mail of 3:07 AM MT, Dec 9 (STATED by him): 360x270, drawer ss; close: aim = the eyeballs' middle less 0.042 in y, the camera 0.42 m
# before it along the head's forward and 0.01 up,
# setCamera 26; faces f57 and f117 of F1.32 by his numbers.
# THE DISTANCE IS NOT HIS: a test still of this tool at his 0.42 m (not kept) drew the mouth's opening 134 px wide and 44 high; his cell
# R05 L has it 93 wide and 22 high (x 137-229, y 156-177, both by the joined tooth-or-dark region). Why is UNKNOWN. Here the camera stands
# 0.59 m before the aim (0.42 x 1.44, by the widths), so the px are near his size; the seat's rows are not drawn.
# NOT his still: this tool's own state (preset hand.before-draw, seed 1987, tick 1260, Donnie idle, the look held on the seat), not his
# (night.first, seed 1988, the line F1.32). The eyeballs' middle (0.80525, 1.2924, 0.03177) and the forward (-0.86013, 0.00418, 0.51005,
# the +Z column of donnie_head's world matrix, not of donnie_head_mount's) are taken from w7F.rough.hold.png.record.json of this state.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/tmp/w/j2; S=$1; P=4643; H=/dev/shm/f/w7.n.rough.glb; mkdir -p $S
F57='{"mouthSmileLeft":0.8875,"mouthSmileRight":0.8875,"cheekSquintLeft":0.6375,"cheekSquintRight":0.6375,"mouthLowerDownLeft":0.73,"mouthLowerDownRight":0.73,"jawOpen":0.33,"mouthUpperUpLeft":0.1375,"mouthUpperUpRight":0.1375,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
F117='{"mouthSmileLeft":0.9146,"mouthSmileRight":0.9146,"cheekSquintLeft":0.6646,"cheekSquintRight":0.6646,"mouthLowerDownLeft":0.7951,"mouthLowerDownRight":0.7951,"jawOpen":0.3951,"mouthUpperUpLeft":0.1646,"mouthUpperUpRight":0.1646,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
one() { xvfb-run -a node $D/ring_still.mjs --root $R --tier rough --head $H --place $2 --aim $3 --look 0,1.25,0.898 --px 360,270 --fov $4 --face $5 --shapes "$6" --drawer ss --port $P --out $S/$1.png > $S/$1.log 2>&1 < /dev/null; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S/done.txt; }
one m383way.rough.f57.close 0.29777,1.26287,0.33270 0.80525,1.25040,0.03177 26 F1.32_f57 "$F57"
one m383way.rough.f117.close 0.29777,1.26287,0.33270 0.80525,1.25040,0.03177 26 F1.32_f117 "$F117"
echo "stills done" >> $S/done.txt
