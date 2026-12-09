#!/bin/bash
# SCRATCH qrow7.sh: a read, no trial of the fit: the pair's film page rows on 8ed771c62 (the pair + the tip ce45fe8e2) with ONE line taken out in the scratch tree alone:
# the call sendBonesIfChanged() in src/capture/api.ts (the tip's B4797 (3) trial). Laid by /tmp/lay, which is removed at the end. Nothing committed. Under cap.sh's wall cap.
C=8ed771c62574b52f2ee85bdf4a5de0816799cd39; D=/tmp/s92/qrow7; rm -f $D.done; M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F" > $D.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
mkdir -p /tmp/lay/src/capture; git -C /home/user/workspace/vr-poker show $C:src/capture/api.ts > /tmp/s92/api.tip.ts
grep -v '^  sendBonesIfChanged();$' /tmp/s92/api.tip.ts > /tmp/lay/src/capture/api.ts
echo "lines out: $(diff /tmp/s92/api.tip.ts /tmp/lay/src/capture/api.ts | grep -c '^<') : $(diff /tmp/s92/api.tip.ts /tmp/lay/src/capture/api.ts | grep '^<')" >> $D.prog
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/pit/fs1.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/page_fs1.nobones.film.log tests/world.donnie.mouthpage -t "film"
rm -rf /tmp/lay
echo "ALL $(rg -m1 ' Tests ' /tmp/g1/page_fs1.nobones.film.log) $(cat /tmp/g1/page_fs1.nobones.film.log.capdone) lay $( [ -e /tmp/lay ] && echo there || echo gone ) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
