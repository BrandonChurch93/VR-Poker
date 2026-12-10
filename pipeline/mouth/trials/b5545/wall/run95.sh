#!/bin/bash
# run95.sh (B5545 (4)): after fit95.sh: BARS_w.md's reads, one at a time, everything into /dev/shm: the read by files, bar4s.py at the laugh and at the
# widest speech on the made file, then the two lit close draws at the laugh (the carried file, then the made file) and their read.
# A draw that fails stops the chain (B3671 (1): no second try).
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5545/wall; O=/dev/shm/mi/vt95; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
WAS=/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb; MADE=$O/VT95r/vince-head.rough.glb
chk() { r=$(df -m / | awk 'NR==2{print $4}'); s=$(df -m /dev/shm | awk 'NR==2{print $4}'); l=$(cut -d' ' -f1 /proc/loadavg); m=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $r MB, /dev/shm $s MB, load $l, memory $m MB"
  [ "$r" -ge 350 ] && [ "$s" -ge 900 ] && [ "$m" -ge 1500 ] && awk "BEGIN{exit !($l <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/run.done; exit 7; }; }
[ -f $MADE ] || { echo "no made file"; echo nofile > $O/run.done; exit 6; }
echo "the made file: sha256 $(sha256sum $MADE | cut -c1-64), blob $(git -C $R hash-object $MADE), $(stat -c %s $MADE) B"
python3 $D/read95.py $WAS $MADE $R/pipeline/mouth/trials/vince.VT90L.json $D/vince.VT95r.json $O/VT95r/vince.rough.json
cd /dev/shm/mi/bar4
python3 bar4s.py "THE LAUGH'S PEAK; rough, the made file VT95r" $MADE /dev/shm/mi/vh2/page_weights.laugh.rough.placed.json /dev/shm/mi/lit/shares_cull/laugh.rough.fitted.npz asthestill
python3 bar4s.py "THE WIDEST SPEECH; rough, the made file VT95r" $MADE /dev/shm/mi/vh2/page_weights.rest.rough.placed.json /dev/shm/mi/lit/shares_cull/wide.rough.fitted.npz
for s in was made; do
  if [ $s = was ]; then G=$WAS; else G=$MADE; fi
  chk "the draw vt95_$s"; bash $R/pipeline/mouth/trials/b5288/tongue/drawlit94c.sh vt95_$s rough $G laugh 13.3 > $O/draw.$s.out 2>&1; cat $O/draw.$s.out | cut -c1-300
  if grep -q FAILED $O/draw.$s.out || [ ! -f /dev/shm/mi/lit/vt95_$s/vince_rough_cam_laugh.png ]; then echo "STOPPED: the draw vt95_$s failed; no second try"; echo drawfailed > $O/run.done; exit 5; fi
done
python3 $D/still95.py /dev/shm/mi/lit/vt95_was/vince_rough_cam_laugh.png /dev/shm/mi/lit/vt95_made/vince_rough_cam_laugh.png $O/b5545_vt95r.png
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/run.done
