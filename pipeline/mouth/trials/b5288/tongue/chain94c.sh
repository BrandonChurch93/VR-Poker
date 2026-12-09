#!/bin/bash
# chain94c.sh: B5370 (6), the sheet's close cells: four film draws in ONE run, one at a time under the guard (drawlit94c.sh): the made file (VT94f carried,
# 30fd4eeb) and the twin (e681627e), each at the laugh's peak then at the widest speech, from seat 1's own eye and aim with the upright angle 13.3 degrees
# in place of 70 (the mouth stands about 6 times as large; nothing else differs from chain94.sh's draws). Stills to /dev/shm/mi/lit/vt94c_{made,twin}/.
# No bar reads these stills; they are for the readers' sheet. No second try.
rm -f /dev/shm/mi/vt94/chain94c.done; st=done
for s in made twin; do for m in laugh wide; do
  case $s in made) G=/dev/shm/mi/vt94/made/vince-head.film.glb;; twin) G=/dev/shm/mi/v79/VT90Rp/vince-head.film.glb;; esac
  l=$(cut -d' ' -f1 /proc/loadavg); mm=$(free -m | awk 'NR==2{print $7}'); awk "BEGIN{exit !($l <= 4 && $mm >= 1500)}" || { echo "STOPPED before $s $m: load $l, memory $mm MB"; st=stopped; break 2; }
  bash /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5288/tongue/drawlit94c.sh vt94c_$s film $G $m 13.3
  [ -s /dev/shm/mi/lit/vt94c_$s/vince_film_cam_$([ $m = laugh ] && echo laugh || echo aaWidest).png ] || { echo "NO STILL from $s $m: the chain stops here (no second try)"; st=stopped; break 2; }
done; done
echo $st > /dev/shm/mi/vt94/chain94c.done
