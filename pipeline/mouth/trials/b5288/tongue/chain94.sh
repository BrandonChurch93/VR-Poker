#!/bin/bash
# chain94.sh: BARS_u.md's draws: four film draws in ONE run, one at a time under the guard (drawlit93.sh): the made file (VT94f carried) and the twin
# (e681627e), each at the laugh's peak then at the widest speech. Stills to /dev/shm/mi/lit/vt94_{made,twin}/. No second try.
rm -f /dev/shm/mi/vt94/chain94.done; st=done
for s in made twin; do for m in laugh wide; do
  case $s in made) G=/dev/shm/mi/vt94/made/vince-head.film.glb;; twin) G=/dev/shm/mi/v79/VT90Rp/vince-head.film.glb;; esac
  l=$(cut -d' ' -f1 /proc/loadavg); mm=$(free -m | awk 'NR==2{print $7}'); awk "BEGIN{exit !($l <= 4 && $mm >= 1500)}" || { echo "STOPPED before $s $m: load $l, memory $mm MB"; st=stopped; break 2; }
  bash /dev/shm/mi/vt93/drawlit93.sh vt94_$s film $G $m
  [ -s /dev/shm/mi/lit/vt94_$s/vince_film_cam_$([ $m = laugh ] && echo laugh || echo aaWidest).png ] || { echo "NO STILL from $s $m: the chain stops here (no second try)"; st=stopped; break 2; }
done; done
echo $st > /dev/shm/mi/vt94/chain94.done
