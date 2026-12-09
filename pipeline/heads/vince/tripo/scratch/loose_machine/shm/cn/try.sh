#!/bin/bash
# try.sh <name> <film box> <rough box>
cd /home/user/workspace/VR-Poker/pipeline/heads/vince/tripo; export PYTHONDONTWRITEBYTECODE=1; W=/dev/shm/vh/work2/f8447662; L=/dev/shm/vh/lcp
CHIN_EASE_PX=/dev/shm/vh/cn/px.$1 python3 -B scratch/chin_normals_ease.py /dev/shm/vh/pairs/ct6 /dev/shm/vh/pw/t "0,1.25,0.898,-0.827,1.26,0,13.3" $2 $3 > /dev/shm/vh/cn/ease.$1.txt 2>&1; grep "bytes:\|their box\|Error\|rest" /dev/shm/vh/cn/ease.$1.txt | cut -c1-330
python3 -B scratch/chin_ease_bars.py /dev/shm/vh/F2_laugh.copy.png /dev/shm/vh/cn/bars.$1 forecast=/dev/shm/vh/cn/px.$1,$L/ct6/plain,$L/ct6/nonormals,$W/lit_ct6/paint 2>&1 | grep "^forecast\|Error" | cut -c1-420
rm -rf __pycache__ scratch/__pycache__
