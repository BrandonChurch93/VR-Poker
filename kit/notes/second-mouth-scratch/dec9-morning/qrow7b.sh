#!/bin/bash
# SCRATCH qrow7b.sh: a read, no trial of the fit (B5256 (3), B5260 (3)): the pair's film page rows on 8ed771c62 (the pair + the tip ce45fe8e2) with the tip's commit 9cf40934a
# (the B4797 (3) trial) taken out in the scratch tree alone: its four changed source files laid (vite.config.ts left as the merge has it: the old tip's lacks the page's own line of my branch; the trial adds one test name there) as they stand on the old tip 9752b6f9c
# (src/capture/api.ts, src/core/instances.ts, src/scenes/room/shapes.ts, src/scenes/table/draw.ts, vite.config.ts). Laid by /tmp/lay, removed at the end. Nothing committed.
C=8ed771c62574b52f2ee85bdf4a5de0816799cd39; B=9752b6f9c16fddd3660f38813a9534418361f074; D=/tmp/s92/qrow7b; rm -f $D.done; M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F" > $D.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
for f in src/capture/api.ts src/core/instances.ts src/scenes/room/shapes.ts src/scenes/table/draw.ts; do mkdir -p /tmp/lay/$(dirname $f); git -C /home/user/workspace/vr-poker show $B:$f > /tmp/lay/$f || { echo "NOFILE $f" > $D.done; rm -rf /tmp/lay; exit 1; }; echo "laid $f $(sha256sum /tmp/lay/$f | cut -c1-12); sendonce in it: $(grep -c sendonce /tmp/lay/$f)" >> $D.prog; done
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/pit/fs1.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/page_fs1.notrial.film.log tests/world.donnie.mouthpage -t "film"
rm -rf /tmp/lay
echo "ALL $(rg -m1 ' Tests ' /tmp/g1/page_fs1.notrial.film.log) $(cat /tmp/g1/page_fs1.notrial.film.log.capdone) lay $( [ -e /tmp/lay ] && echo there || echo gone ) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
