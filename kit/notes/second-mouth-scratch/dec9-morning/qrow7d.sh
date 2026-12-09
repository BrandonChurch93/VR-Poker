#!/bin/bash
# SCRATCH qrow7d.sh: a read, no trial of the fit (B5256 (3), read 4, the last): the pair's film page rows on 8ed771c62 (the pair + the tip ce45fe8e2) with ONE thing changed in the
# scratch tree alone: in src/world/lights.ts the line under "const donnieLipKneeSnippet =" reads `false` in place of `manKey === "donnie"`, so the lip-gated soft knee of the
# light's commit 258d2a919 (B4517 (1), k 0.55, p 2.2) is not put into Donnie's head shader. Laid by /tmp/lay, removed at the end. Nothing committed.
C=8ed771c62574b52f2ee85bdf4a5de0816799cd39; D=/tmp/s92/qrow7d; rm -f $D.done; M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F" > $D.prog; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D.done; exit 1; }
mkdir -p /tmp/lay/src/world; git -C /home/user/workspace/vr-poker show $C:src/world/lights.ts > /tmp/s92/lights.tip.ts
/usr/local/bin/python3 - <<'PY' || { echo "NOEDIT" > /tmp/s92/qrow7d.done; rm -rf /tmp/lay; exit 1; }
import sys
L = open('/tmp/s92/lights.tip.ts').read().split('\n')
i = [n for n, s in enumerate(L) if s.strip() == 'const donnieLipKneeSnippet =']
assert len(i) == 1 and L[i[0] + 1].strip() == 'manKey === "donnie"', (i,)
L[i[0] + 1] = L[i[0] + 1].replace('manKey === "donnie"', 'false')
open('/tmp/lay/src/world/lights.ts', 'w').write('\n'.join(L))
PY
echo "laid src/world/lights.ts $(sha256sum /tmp/lay/src/world/lights.ts | cut -c1-12); lines differing from the merge's: $(diff /tmp/s92/lights.tip.ts /tmp/lay/src/world/lights.ts | grep -c '^[<>]')" >> $D.prog
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/pit/fs1.film.glb" bash /tmp/don/cap.sh $C /tmp/g1/page_fs1.noknee.film.log tests/world.donnie.mouthpage -t "film"
rm -rf /tmp/lay
echo "ALL $(rg -m1 ' Tests ' /tmp/g1/page_fs1.noknee.film.log) $(cat /tmp/g1/page_fs1.noknee.film.log.capdone) lay $( [ -e /tmp/lay ] && echo there || echo gone ) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
