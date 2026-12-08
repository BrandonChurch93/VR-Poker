#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# dropdraw.sh <label> <head.glb>: one rough draw of a /tmp head at D2.10 frame 9 (close 13.3 and seat 26.3 degrees upright) and the wedge box's dark px beside c5af93eaa's.
l=$1; h=$2; d=/tmp/mouth-proof/b2952/$l; mkdir -p $d
/tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers rough --views front,seat --take D2.10 --frames 9 --head $h --out $d > /tmp/mouth-proof/b2952/log.$l.txt 2>&1 || echo FAILED $l" | rg -v "guard ok"
mv $d/sal_rough_front_D2.10_f9.png $d/sal_rough_front13.3_D2.10_f9.png; mv $d/sal_rough_seat_D2.10_f9.png $d/sal_rough_seat26.3_D2.10_f9.png
python3 - $l <<'P'
import sys, numpy as np
from PIL import Image
O='/tmp/mouth-proof/b2952/'
for v,(x0,x1,y0,y1) in (('front13.3',(425,448,520,566)),('seat26.3',(486,498,545,568))):
    o=[]
    for lab in ('fitc5af',sys.argv[1]):
        L=np.array(Image.open(O+f'{lab}/sal_rough_{v}_D2.10_f9.png').convert('RGB')).astype(float); o.append((int(((L[y0:y1,x0:x1]@np.array([.299,.587,.114]))<70).sum()),L))
    d=np.abs(o[0][1]-o[1][1]).max(2)>8; ys,xs=np.nonzero(d)
    print('DROP',sys.argv[1],v,'dark px in the box:',o[0][0],'->',o[1][0],'; px over 8 apart',int(d.sum()),('x %d %d y %d %d'%(xs.min(),xs.max(),ys.min(),ys.max())) if d.any() else '')
P
echo d > /tmp/mi/wedge.done
