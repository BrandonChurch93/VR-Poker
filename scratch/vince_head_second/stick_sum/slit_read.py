#!/usr/bin/env python3
# slit_read.py <name>: from the three pictures a camera the copy of the faces' owner's teeth-slit test handed out (out/<name>.<tier>.<camera>.{with,no,part}.png),
# the test's own count again by its own rule (band x 0.25..0.75 W, y 0.35..0.75 H; part luma 128 or over; change over 8, luma with 100 or over, G with 0.68 R or
# over), and for the counted px: rows, box, how many lie on the part's rim (a px of the part with one of its 4 neighbours outside the part) and how deep the
# others lie (city-block steps to the nearest px outside the part), luma with less luma without, and the colours. Writes nothing but its print.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
n=sys.argv[1]; lum=lambda a:0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
for t in ('film','rough'):
    for c in ('close','seat'):
        A={k:np.asarray(Image.open(f'out/{n}.{t}.{c}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with','no','part')}
        H,W=A['no'].shape[:2]; band=np.zeros((H,W),bool); band[int(np.floor(H*0.35)):int(np.ceil(H*0.75)),int(np.floor(W*0.25)):int(np.ceil(W*0.75))]=True
        part=lum(A['part'])>=128; d=np.abs(A['with']-A['no']).max(axis=2); w=A['with']
        cnt=band&part&(d>8)&(lum(w)>=100)&(w[...,1]>=0.68*w[...,0])
        depth=ndimage.distance_transform_cdt(part,metric='taxicab')   # 1 = on the rim
        print(f'{n} {t} {c}: the part in the band {int((band&part).sum())} px; counted {int(cnt.sum())}')
        if not cnt.any(): continue
        ys,xs=np.where(cnt); dp=depth[cnt]; dl=(lum(A["with"])-lum(A["no"]))[cnt]
        print(f'   box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; by rows: '+', '.join(f'{y}: {int((ys==y).sum())}' for y in sorted(set(ys))))
        print(f'   on the part\'s rim {int((dp==1).sum())}; one px inside {int((dp==2).sum())}; two {int((dp==3).sum())}; three or more {int((dp>=4).sum())}; the deepest {int(dp.max())-1} px inside')
        print(f'   luma with less luma without: least {dl.min():.1f}, greatest {dl.max():.1f}; lighter on {int((dl>0).sum())}, darker on {int((dl<0).sum())}')
        print(f'   colour without, middle {tuple(int(v) for v in np.median(A["no"][cnt],axis=0))}; with, middle {tuple(int(v) for v in np.median(A["with"][cnt],axis=0))}')
        # px of the part that change at all by more than 8 (counted or not), and the px outside the part that change, in the counted px' box + 6
        y0,y1,x0,x1=max(ys.min()-6,0),ys.max()+7,max(xs.min()-6,0),xs.max()+7
        print(f'   in the box + 6 px: px that change by more than 8: {int((d>8)[y0:y1,x0:x1].sum())}, of them on the part {int(((d>8)&part)[y0:y1,x0:x1].sum())}, of those counted {int(cnt[y0:y1,x0:x1].sum())}')
        # is the changed px straight under / over each counted px (2 rows) outside the part and changed (the stick beside the rim)?
        for dy,nm in ((2,'two rows under'),(-2,'two rows over')):
            yy=np.clip(ys+dy,0,H-1); print(f'   {nm}: outside the part and changed by more than 8 on {int(((~part)&(d>8))[yy,xs].sum())} of {len(ys)}; on the part and changed {int((part&(d>8))[yy,xs].sum())}')
