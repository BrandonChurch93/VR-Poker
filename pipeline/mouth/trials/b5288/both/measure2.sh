#!/bin/bash
# measure.sh: B5508 (1): ONE refit of VT90R's recipe over Vince's head's builder's SECOND line dark trial film file (blob 8f4a8fd1 at dccf8e67), ONE scratch carry of the carried file's piece onto it, ONE close draw. All in /dev/shm; root is not written to.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/ld2; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; V=/dev/shm/vtool2; B=$R/pipeline/mouth/trials
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 300 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED before $1"; exit 7; }; }
echo "tool blob $(git -C $R hash-object $V/pipeline/mouth/fit_mouth.py); input film blob $(git -C $R hash-object $O/vince-head.film.glb)"
chk "the refit (VT90R's recipe over the trial film file)"; t0=$(date +%s); VTOOL=$V bash $B/b4213/fitvin5.sh $O/fitR $B/vince.VT90R.json $O dccf8e671f639c46e121170e06795a0a75ad454f film; echo "refit: $(( $(date +%s) - t0 )) s; $(tail -2 $O/fitR/fit.film.log | cut -c1-200 | tr '\n' ' ')"
[ -s $O/fitR/vince-head.film.glb ] || { echo "NO REFIT FILE"; exit 8; }
python3 $R/pipeline/mouth/carry_piece.py $O/fitR/vince-head.film.glb /dev/shm/mi/v79/VT90Rp/vince-head.film.glb $O/ldcarried.film.glb $O/ld.carry.json | cut -c1-300
[ -s $O/ldcarried.film.glb ] && echo "carried: sha256 $(sha256sum $O/ldcarried.film.glb | cut -c1-64) $(stat -c %s $O/ldcarried.film.glb) B" || { echo "NO CARRIED FILE: the carry stopped"; exit 9; }
chk "the close draw"; /dev/shm/mi/probe/draw.sh ldm2 $O/ldcarried.film.glb
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
