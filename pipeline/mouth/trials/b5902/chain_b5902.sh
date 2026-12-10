#!/bin/bash
# chain_b5902.sh <with|without> (B5902 (2)): one draw of the close frame of B5872 on the tip's page with the tip's own file; `with` sets --count.
set -u; S=${1:?}; O=/dev/shm/mi/b5902/$S; mkdir -p $O /dev/shm/mi/tmp; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1
echo "stage $S: root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), free mem $(free -m | awk 'NR==2{print $7}') MB, c79 at $(cd /dev/shm/c79 && git rev-parse --short=8 HEAD), tool sha256 $(sha256sum /dev/shm/c79/pipeline/mouth/proofb29.mjs | cut -c1-16)"
[ "$(cd /dev/shm/c79 && git rev-parse --short=8 HEAD)" = bfa3d3fa ] || { echo "c79 is not on the tip: stop"; exit 3; }
/tmp/mi/guard.sh || { echo "guard says no: stop"; exit 4; }
X=""; [ "$S" = with ] && X="--count"
cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs --man Sal --tiers rough --views cam --cam 0,1.20,0.90,0,1.20,-0.859,13.3 --w 1280 --h 720 --preset hand.before-draw --out $O --faces laugh $X > $O/run.out 2>&1; rc=$?
grep -E "^count|^/dev|Error" $O/run.out | cut -c1-300; echo "draw exit $rc; still $(stat -c %s $O/sal_rough_cam_laugh.png 2>/dev/null) B, sha256 $(sha256sum $O/sal_rough_cam_laugh.png 2>/dev/null | cut -c1-64); root $(df -m / | awk 'NR==2{print $4}') MB, shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $rc
