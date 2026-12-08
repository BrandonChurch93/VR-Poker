#!/bin/bash
# far eye's six draws: the cards look as the page lays it (frame 33), --page-eye-look, 26.3, film: the named file and the landed file, three draws a drawer
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/fe; mkdir -p $R
for i in 1 2 3; do
  node $D/seat_pair.mjs --root /tmp/w/j2 --tier film --port 4631 --out $R/fe.ss.$i --heads named=/dev/shm/t/named.film.glb,file=$D/donnie-head.film.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $R/fe.ss.$i.log 2>&1
  echo "fe.ss.$i exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/done.txt
done
for i in 1 2 3; do
  xvfb-run -a node $D/seat_pair.mjs --root /tmp/w/j2 --tier film --port 4631 --drawer gl --out $R/fe.gl.$i --heads named=/dev/shm/t/named.film.glb,file=$D/donnie-head.film.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $R/fe.gl.$i.log 2>&1
  echo "fe.gl.$i exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/done.txt
done
echo "fe done" >> $R/done.txt
