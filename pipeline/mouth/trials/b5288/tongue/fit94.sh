#!/bin/bash
# fit94.sh: BARS_u.md: (c0)'s two control fits, then the two trial fits, film alone, one at a time, into /dev/shm; then the carries. Root is not written to.
# The tool: /dev/shm/vtool2 = the tool tree VT90L and VT90R were fitted with (fit_mouth.py blob a831966e) with tongue/tongueTip.patch laid.
set -u; R=/home/user/workspace/VR-Poker; O=/dev/shm/mi/vt94; mkdir -p $O; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; V=/dev/shm/vtool2; B=$R/pipeline/mouth/trials
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 250 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/all.done; exit 7; }; }
same() { c=$(sha256sum $1 | cut -c1-64); [ "$c" = "$2" ] && echo "(c0) $3: $c, byte for byte" || { echo "(c0) NOT MET: $3 is $c against $2; no trial is fitted"; echo c0 > $O/all.done; exit 8; }; }
echo "tool blob $(git -C $R hash-object $V/pipeline/mouth/fit_mouth.py); the tool before the patch $(git -C $R hash-object /tmp/vtool/pipeline/mouth/fit_mouth.py)"
chk "the control of the piece's file"; VTOOL=$V bash $B/b4213/fitvin5.sh $O/ctlL $B/vince.VT90L.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
same $O/ctlL/vince-head.film.glb 271177acf2e8ac75d9b500a5e56ee224e69772bb3cd82cf073f8d573f105babb "VT90L's recipe with the patched tool"
chk "the control of the refit"; VTOOL=$V bash $B/b4213/fitvin5.sh $O/ctlR $B/vince.VT90R.json /dev/shm/mi/v79/in b79ccfcb006b6505fe7cca9a1fe6f83841ac6d41 film
same $O/ctlR/vince-head.film.glb 785e70658e24fb9282fb840a733567675e54112c4c642151992f0ec44ae1c053 "VT90R's recipe with the patched tool"
python3 $R/pipeline/mouth/carry_piece.py $O/ctlR/vince-head.film.glb $O/ctlL/vince-head.film.glb $O/ctl.carried.film.glb $O/ctl.carry.json | cut -c1-200
same $O/ctl.carried.film.glb e681627ed0d4d95338029a9ed25d5806f680ead9118d04fcf75f48f8d05654dd "the controls' carry"
rm -f $O/ctlL/vince-head.film.glb $O/ctlR/vince-head.film.glb $O/ctl.carried.film.glb
chk "VT94f (the piece's file)"; VTOOL=$V bash $B/b4213/fitvin5.sh $O/VT94f $B/vince.VT94f.json /tmp/vinB/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film
chk "VT94fR (the refit)"; VTOOL=$V bash $B/b4213/fitvin5.sh $O/VT94fR $B/vince.VT94fR.json /dev/shm/mi/v79/in b79ccfcb006b6505fe7cca9a1fe6f83841ac6d41 film
mkdir -p $O/made; python3 $R/pipeline/mouth/carry_piece.py $O/VT94fR/vince-head.film.glb $O/VT94f/vince-head.film.glb $O/made/vince-head.film.glb $O/made/vince.film.carry.json | cut -c1-200
[ -s $O/made/vince-head.film.glb ] && echo "made: sha256 $(sha256sum $O/made/vince-head.film.glb | cut -c1-64) $(stat -c %s $O/made/vince-head.film.glb) B" || echo "NO MADE FILE: the carry stopped"
python3 -c "
import json
for n in ('VT94f', 'VT94fR'): print(n, 'tongueTip', json.load(open('$O/' + n + '/vince.film.json')).get('tongueTip'))"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/all.done
