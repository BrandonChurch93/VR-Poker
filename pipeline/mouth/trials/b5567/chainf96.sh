#!/bin/bash
# chainf96.sh (B5567 (2), third read, the lit draws): the face with the most px by faces_sum.py (D1.10, frame 25) drawn lit on film, the made file VT96f
# (fa3640d3) and its base (30fd4eeb), close (13.3 degrees) and from the seat (70 degrees): four draws, one at a time, each after the numbers are read.
set -u; O=/dev/shm/mi/vt96/owed; MIX=$O/mix.D1.10.f25.json
for job in "f96_made_c /dev/shm/mi/vt96/made/vince-head.film.glb 13.3" "f96_base_c /dev/shm/mi/vt94/made/vince-head.film.glb 13.3" "f96_made_s /dev/shm/mi/vt96/made/vince-head.film.glb 70" "f96_base_s /dev/shm/mi/vt94/made/vince-head.film.glb 70"; do
  set -- $job; fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the draw $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED"; echo stopped > $O/chainf96.done; exit 7; }
  bash $O/drawmix96.sh $1 film $2 wide $3 $MIX > $O/draw.$1.out 2>&1; cat $O/draw.$1.out | cut -c1-300
  if grep -q FAILED $O/draw.$1.out || [ ! -f /dev/shm/mi/lit/$1/vince_film_cam_aaWidest.png ]; then echo "STOPPED: the draw failed; no second try"; echo drawfailed > $O/chainf96.done; exit 5; fi
done
echo done > $O/chainf96.done
