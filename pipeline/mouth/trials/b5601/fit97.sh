#!/bin/bash
# fit97.sh (B5601 (5)): (c0) the carry's control, then the ONE film fit of VT97f into /dev/shm, then the carry of its piece into the made file 30fd4eeb.
# No second fit. Root is not written to. The tool: /dev/shm/vtool2 (VT94f's: fit_mouth.py blob 0ed946db).
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/vt97; mkdir -p $O; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; BASE=/dev/shm/mi/vt94/made/vince-head.film.glb
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/fit.all.done; exit 7; }; }
W=30fd4eebb1491fc18bc04990ed8f9e101d3b8a6027cc5cdbdea63fc09ca3d75e
[ "$(sha256sum $BASE | cut -c1-64)" = $W ] || { echo "the base in hand is not 30fd4eeb: no fit"; echo base > $O/fit.all.done; exit 8; }
echo "tool blob $(git -C $R hash-object /dev/shm/vtool2/pipeline/mouth/fit_mouth.py)"
python3 $R/pipeline/mouth/carry_piece.py $BASE $BASE $O/c0.film.glb $O/c0.carry.json > /dev/null 2>&1; c=$(sha256sum $O/c0.film.glb | cut -c1-64); rm -f $O/c0.film.glb
if [ "$c" != $W ]; then echo "(c0) NOT MET: the base's piece carried into the base gives $c; the trial is not fitted"; echo c0 > $O/fit.all.done; exit 8; fi
echo "(c0) MET: the base's piece carried into the base gives $c, the base byte for byte"
chk "VT97f (the ONE film fit)"; t0=$(date +%s)
VTOOL=/dev/shm/vtool2 bash $R/pipeline/mouth/trials/b4213/fitvin5.sh $O/VT97f $R/pipeline/mouth/trials/b5601/vince.VT97f.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
echo "the fit: $(( $(date +%s) - t0 )) s"; mkdir -p $O/made
python3 $R/pipeline/mouth/carry_piece.py $BASE $O/VT97f/vince-head.film.glb $O/made/vince-head.film.glb $O/made/vince.film.carry.json | cut -c1-240
[ -s $O/made/vince-head.film.glb ] && echo "made: sha256 $(sha256sum $O/made/vince-head.film.glb | cut -c1-64), blob $(git -C $R hash-object $O/made/vince-head.film.glb), $(stat -c %s $O/made/vince-head.film.glb) B" || echo "NO MADE FILE: the carry stopped"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/fit.all.done
