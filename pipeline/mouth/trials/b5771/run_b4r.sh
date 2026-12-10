#!/bin/bash
# run_b4r.sh (b5771/BARS_b4r.md): b4read.py's five steps, one after another, into /dev/shm; no build, no draw. Stops at (O0) NOT MET or a tool's stop.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5771; O=/dev/shm/mi/b5771; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; mkdir -p $O; cd /dev/shm/mi
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
echo "before: the carried rough $(sha256sum /dev/shm/mi/vt95/ctl/vince-head.rough.glb | cut -c1-8), VT95r $(sha256sum /dev/shm/mi/vt95/VT95r/vince-head.rough.glb | cut -c1-8)"
for s in o0 o1 o23 o4 o5; do chk $s; python3 $D/b4read.py $s; e=$?; [ $e -eq 0 ] || { echo "STOPPED: b4read.py $s ended with $e"; exit $e; }; done
echo "after: the carried rough $(sha256sum /dev/shm/mi/vt95/ctl/vince-head.rough.glb | cut -c1-8), VT95r $(sha256sum /dev/shm/mi/vt95/VT95r/vince-head.rough.glb | cut -c1-8); $(TZ=America/Boise date '+%-I:%M:%S %p') the end"
