#!/bin/bash
# B5328 (3): the control (c0), then the ONE fit of VT93r (top 2.05), rough alone, into /dev/shm; one at a time. Root is not written to.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/vt93; mkdir -p $O; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 250 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/all.done; exit 7; }; }
chk "the control"; VTOOL=/tmp/vtool bash $R/pipeline/mouth/trials/b4213/fitvin5.sh $O/ctl $R/pipeline/mouth/trials/vince.VT90L.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough
c=$(sha256sum $O/ctl/vince-head.rough.glb | cut -c1-64); w=$(sha256sum /tmp/vinB/VT90L/vince-head.rough.glb | cut -c1-64)
if [ "$c" != "$w" ]; then echo "(c0) NOT MET: control $c against $w; the trial is not fitted"; echo c0 > $O/all.done; exit 8; fi
echo "(c0) MET: the control is $c, VT90L's rough byte for byte"
chk "VT93r"; VTOOL=/tmp/vtool bash $R/pipeline/mouth/trials/b4213/fitvin5.sh $O/VT93r $R/pipeline/mouth/trials/vince.VT93r.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/all.done
