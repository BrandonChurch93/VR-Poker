#!/bin/bash
# chainw.sh (B5547 (2)): W1's lines on VT95r: six rough lit draws from seat1's camera at 70 degrees, one at a time (b5288/chain93.sh's way with tongue/drawlit94c.sh,
# whose 5th word is the camera's angle): made = VT95r 27ea6640, placed = cf2fda54, was = the carried ad91a0d7; the laugh's peak and the widest speech. A failed draw stops the chain.
R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/vt95/w; rm -f $O/chainw.done
for which in made placed was; do for pose in laugh wide; do
  case $which in made) G=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb;; placed) G=/dev/shm/mi/v79/in/vince-head.rough.glb;; was) G=/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb;; esac
  l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}'); rt=$(df -m / | awk 'NR==2{print $4}'); sm=$(df -m /dev/shm | awk 'NR==2{print $4}')
  if [ "$rt" -lt 350 ] || [ "$sm" -lt 900 ] || [ "$m" -lt 1500 ] || ! awk "BEGIN{exit !($l <= 4)}"; then echo "STOPPED before vt95w_$which $pose: root $rt shm $sm load $l mem $m"; echo stopped > $O/chainw.done; exit 7; fi
  bash $R/pipeline/mouth/trials/b5288/tongue/drawlit94c.sh vt95w_$which rough $G $pose 70 > $O/draw.$which.$pose.out 2>&1; cut -c1-220 $O/draw.$which.$pose.out
  f=/dev/shm/mi/lit/vt95w_$which/vince_rough_cam_$([ $pose = laugh ] && echo laugh || echo aaWidest).png
  if grep -q FAILED $O/draw.$which.$pose.out || [ ! -f $f ]; then echo "STOPPED: the draw vt95w_$which $pose failed; no second try"; echo drawfailed > $O/chainw.done; exit 5; fi
done; done; echo done > $O/chainw.done
