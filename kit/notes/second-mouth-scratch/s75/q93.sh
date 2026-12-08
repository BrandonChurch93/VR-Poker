#!/bin/bash
# q93 (B3961 (1), (2), (3); B3954 (4)): the far frame's rows with the working tree's test and tool laid over fafa093e (clause (b) at 1 px; the near and far classes,
# the bar on the near one; the lips' line from the skin's own lip loop; the slit as clause (c)): rough on the landed head, rough on e2 by the row's switch, film on the landed head.
C=fafa093e6c8acfe7cecd7d5a81097c37b58fb138; rm -f /tmp/s75/q93.done; : > /tmp/s75/q93.prog
until [ -s /tmp/s75/q92.done ]; do sleep 3; done
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q93.done; exit 1; }
rm -rf /tmp/lay; mkdir -p /tmp/lay/tests /tmp/lay/pipeline/mouth; cp /tmp/st/D.ts /tmp/lay/tests/world.donnie.fardots.test.ts; cp /tmp/st/piece_before_skin.new.py /tmp/lay/pipeline/mouth/piece_before_skin.py
cd /tmp
bash /tmp/don/oneb.sh $C /tmp/slit/fd_r3_rough.log tests/world.donnie.fardots -t "rough, tick"; echo "rough $(cat /tmp/slit/fd_r3_rough.log.done)" >> /tmp/s75/q93.prog
ENVV="DONNIE_FARDOTS_ROUGH=/tmp/hd/e2.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/fd_r3_e2.log tests/world.donnie.fardots -t "rough, tick"; echo "e2 $(cat /tmp/slit/fd_r3_e2.log.done)" >> /tmp/s75/q93.prog
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q93.done; exit 1; }
bash /tmp/don/oneb.sh $C /tmp/slit/fd_r3_film.log tests/world.donnie.fardots -t "film, tick"; echo "film $(cat /tmp/slit/fd_r3_film.log.done)" >> /tmp/s75/q93.prog
rm -rf /tmp/lay
echo "Q93 DONE stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q93.done
