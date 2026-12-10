#!/bin/bash
# drawk2.sh <label> <rough head.glb> <upright angle> <width> <height> <aimX,aimY,aimZ> (b5700/WORDS_2b.md, pushed before this tool; drawk.sh with the aim as a sixth word, nothing else changed): ONE lit still of Vince, rough, the laugh's peak
# from seat 1's eye, on the tree checked out in the scratch clone /dev/shm/c79. It is b5288/tongue/drawlit94c.sh's own call for the laugh (proofb29.mjs
# --views cam --cam 0,1.25,0.898,-0.859,1.23,0,<angle> --preset hand.before-draw --faces laugh --line C6.21 --head <glb>, under /tmp/mi/guard.sh) with the width and
# the height as words in place of 1280 and 720. Everything in /dev/shm. Stops under 900 MB in /dev/shm or under 350 MB on root.
l=$1; g=$2; O=/dev/shm/mi/lit/$l; mkdir -p $O; export TMPDIR=/dev/shm/mi/tmp; mkdir -p $TMPDIR
R=$(df -m / | awk 'NR==2{print $4}'); S=$(df -m /dev/shm | awk 'NR==2{print $4}'); echo "$l before: root $R MB, /dev/shm $S MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p'); head $(sha256sum $g | cut -c1-12)"
if [ "$S" -lt 900 ] || [ "$R" -lt 350 ]; then echo "under 900 MB in /dev/shm or under 350 MB on root: no draw"; echo "FAILED guard $l"; exit 1; fi
C="--man Vince --tiers rough --views cam --cam 0,1.25,0.898,${6:?aim},${3:?angle} --w ${4:?width} --h ${5:?height} --preset hand.before-draw --out $O"; t0=$(date +%s)
bash -c "/tmp/mi/guard.sh && cd /dev/shm/c79 && node pipeline/mouth/proofb29.mjs $C --faces laugh --line C6.21 --head $g > $O/log.rough.laugh.txt 2>&1 || echo FAILED draw $l"
echo "$l: $(( $(date +%s) - t0 )) s; $(grep -v WARN $O/log.rough.laugh.txt | grep . | tail -2 | cut -c1-160 | tr '\n' ' ')"
echo "$l after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, $(TZ=America/Boise date '+%-I:%M:%S %p')"
