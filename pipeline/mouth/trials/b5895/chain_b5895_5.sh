#!/bin/bash
# chain_b5895_5.sh <tip|car> <fov> (B5895 (5), read 2): one --skipscan run on the tip's page (c79 on bfa3d3fa). tip = the tip's rough file as it
# stands; car = my carried rough (523eaa32, a copy in shared memory) by --head. Stills to shared memory alone. One process; a failed run stops.
set -u; S=${1:?}; FOV=${2:?}; O=/dev/shm/mi/b5895/scan_${S}_$FOV; mkdir -p $O /dev/shm/mi/tmp; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1
echo "stage scan $S $FOV: root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), free mem $(free -m | awk 'NR==2{print $7}') MB, c79 at $(cd /dev/shm/c79 && git rev-parse --short=8 HEAD)"
[ "$(cd /dev/shm/c79 && git rev-parse --short=8 HEAD)" = bfa3d3fa ] || { echo "c79 is not on the tip: stop"; exit 3; }
/tmp/mi/guard.sh || { echo "guard says no: stop"; exit 4; }
H=""; [ "$S" = car ] && H="--head /dev/shm/mi/b5872/car.rough.glb"
cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs --man Sal --tiers rough --views cam --cam 0,1.20,0.90,0,1.20,-0.859,$FOV --w 1280 --h 720 --preset hand.before-draw --out $O --faces laugh --skipscan $H > $O/run.out 2>&1; rc=$?
grep -v "^scan " $O/run.out | tail -4; echo "run exit $rc; stills $(ls $O/*.png 2>/dev/null | wc -l), $(du -sm $O | cut -f1) MB; whole sha256 $(sha256sum $O/sal_rough_cam_laugh.png 2>/dev/null | cut -c1-64); root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $rc
