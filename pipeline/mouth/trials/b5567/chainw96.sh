#!/bin/bash
# chainw96.sh (B5567 (2), W1's lines on film): two fresh film draws of the PLACED film file at 70 degrees (the laugh's peak, the widest speech), one at a
# time under the guard by tongue/drawlit94c.sh. The made file's seat stills (run96.sh's, 7:09 to 7:12 PM) and the base's (chain94.sh's) are in hand.
set -u; O=/dev/shm/mi/vt96/owed; G=/dev/shm/mi/v79/in/vince-head.film.glb; T=/home/user/workspace/VR-Poker/pipeline/mouth/trials
for pose in laugh wide; do
  fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before the draw vt96w_placed $pose: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED"; echo stopped > $O/chainw96.done; exit 7; }
  bash $T/b5288/tongue/drawlit94c.sh vt96w_placed film $G $pose 70 > $O/draw.placed.$pose.out 2>&1; cat $O/draw.placed.$pose.out | cut -c1-300
  fn=$([ $pose = laugh ] && echo laugh || echo aaWidest)
  if grep -q FAILED $O/draw.placed.$pose.out || [ ! -f /dev/shm/mi/lit/vt96w_placed/vince_film_cam_$fn.png ]; then echo "STOPPED: the draw failed; no second try"; echo drawfailed > $O/chainw96.done; exit 5; fi
done
echo done > $O/chainw96.done
