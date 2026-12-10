#!/bin/bash
# fit95.sh (B5545 (4)): the control (c0), then the ONE rough fit of the scratch trial VT95r, into /dev/shm; one at a time. Root is not written to.
# b5288/fit93.sh's way, word for word but the recipe, the folder and the root's stop (350 MB, B5522).
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/vt95; mkdir -p $O; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 350 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/all.done; exit 7; }; }
chk "the control"; VTOOL=/tmp/vtool bash $R/pipeline/mouth/trials/b4213/fitvin5.sh $O/ctl $R/pipeline/mouth/trials/vince.VT90L.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough
c=$(sha256sum $O/ctl/vince-head.rough.glb | cut -c1-64); w=ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e
if [ "$c" != "$w" ]; then echo "(c0) NOT MET: control $c against $w; the trial is not fitted"; echo c0 > $O/all.done; exit 8; fi
echo "(c0) MET: the control is $c, the carried rough file byte for byte"
chk "VT95r"; VTOOL=/tmp/vtool bash $R/pipeline/mouth/trials/b4213/fitvin5.sh $O/VT95r $R/pipeline/mouth/trials/b5545/wall/vince.VT95r.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/all.done
