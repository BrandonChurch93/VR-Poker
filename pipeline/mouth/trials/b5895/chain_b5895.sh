#!/bin/bash
# chain_b5895.sh <tip|built> (B5895 (4) (c)): one draw on the tip's page (c79 on bfa3d3fa), the seat's frame of B5872 (3), with --stats: the page's
# own count of draw calls. tip = the tip's rough file as it stands; built = the build ac9cdbe3 handed by --head. One draw a call; a failed draw stops.
set -u; S=${1:?}; O=/dev/shm/mi/b5895; mkdir -p $O/$S /dev/shm/mi/tmp; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1
echo "stage $S: root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), free mem $(free -m | awk 'NR==2{print $7}') MB, c79 at $(cd /dev/shm/c79 && git rev-parse --short=8 HEAD)"
[ "$(cd /dev/shm/c79 && git rev-parse --short=8 HEAD)" = bfa3d3fa ] || { echo "c79 is not on the tip: stop"; exit 3; }
/tmp/mi/guard.sh || { echo "guard says no: stop"; exit 4; }
H=""; [ "$S" = built ] && H="--head /dev/shm/mi/b5888/built.rough.glb"
cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs --man Sal --tiers rough --views cam --cam 0,1.20,0.90,0,1.20,-0.859,70 --w 1280 --h 720 --preset hand.before-draw --out $O/$S --faces laugh --stats $H; rc=$?
echo "draw exit $rc; still sha256 $(sha256sum $O/$S/sal_rough_cam_laugh.png 2>/dev/null | cut -c1-64); root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $rc
