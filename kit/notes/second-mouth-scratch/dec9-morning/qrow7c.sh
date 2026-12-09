#!/bin/bash
# SCRATCH qrow7c.sh: a read, no trial of the fit (B5256 (3), read 3): the pair's film page rows on d417d26cd (the pair c0fc7cda0 + the tip 9752b6f9c), nothing laid.
# Why: every film page read with the lip's top band at 175.4 stood on tree 0750577ce, whose tip parent is 0c9c5c51d, not 9752b6f9c; the page was never read on 9752b6f9c.
# 175.4 here: the change lies in 9752b6f9c..ce45fe8e2. 160.7 here: it lies in 0c9c5c51d..9752b6f9c.
C=d417d26cd; C=$(git -C /home/user/workspace/vr-poker rev-parse $C); D=/tmp/s92/qrow7c; rm -f $D.done; M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F commit $C" > $D.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/pit/fs1.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/page_fs1.oldtip.film.log tests/world.donnie.mouthpage -t "film"
echo "ALL $(rg -m1 ' Tests ' /tmp/g1/page_fs1.oldtip.film.log) $(cat /tmp/g1/page_fs1.oldtip.film.log.capdone) lay $( [ -e /tmp/lay ] && echo there || echo gone ) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
