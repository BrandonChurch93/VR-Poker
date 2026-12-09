#!/bin/bash
# chain_p.sh: PROBE_t.md: the two copies made and proved, then three film draws at the widest speech, one at a time (drawlit93.sh under the guard):
# the carried film file again (the twin), Pk (the tongue's stored colour at nought), Ps (times 1/1.4). All in /dev/shm; root is not written to.
R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/pt; G=/dev/shm/mi/v79/VT90Rp/vince-head.film.glb; rm -f $O/chain_p.done; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; st=done
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), memory $(free -m | awk 'NR==2{print $7}') MB"
python3 $R/pipeline/mouth/trials/b5288/tongue/probe_t.py $G $O/Pk.film.glb black || st=stopped
python3 $R/pipeline/mouth/trials/b5288/tongue/probe_t.py $G $O/Ps.film.glb scale 0.7142857142857143 || st=stopped
if [ $st = done ]; then for s in twin Pk Ps; do
  case $s in twin) F=$G;; *) F=$O/$s.film.glb;; esac
  l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}'); awk "BEGIN{exit !($l <= 4 && $m >= 1500)}" || { echo "STOPPED before $s: load $l, memory $m MB"; st=stopped; break; }
  bash /dev/shm/mi/vt93/drawlit93.sh pt_$s film $F wide
  [ -s /dev/shm/mi/lit/pt_$s/vince_film_cam_aaWidest.png ] || { echo "NO STILL from $s: the probe stops here (no second try)"; st=stopped; break; }
done; fi
echo $st > $O/chain_p.done
