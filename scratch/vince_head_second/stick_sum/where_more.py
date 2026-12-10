#!/usr/bin/env python3
# where_more.py: from the pictures handed out by the test's copy (out/), the mask's joined patches of 50 px or more with their box and mean colour,
# the counted px in each (stick px by the flat picture with the head, and not), and the mask's px on rows 350 to 359. Writes nothing but its print.
import numpy as np
from PIL import Image
from scipy import ndimage
o='out'
for n,t in (('W1','film'),('W1','rough'),('W2','film'),('W2','rough')):
    A={k:np.asarray(Image.open(f'{o}/{n}.{t}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with','no','lip')}
    H,W=A['no'].shape[:2]; x0,x1,y0,y1=160,480,168,360
    r,g,b=A['no'][...,0],A['no'][...,1],A['no'][...,2]; L=0.2126*r+0.7152*g+0.0722*b
    band=np.zeros((H,W),bool); band[y0:y1,x0:x1]=True
    mask=band&(L>=115)&(g>=0.72*r)&(b>=0.48*r)
    lit=mask&(np.abs(A['with']-A['no']).max(axis=2)>12)
    lp=A['lip']; green=(lp[...,1]>lp[...,0]+35)&(lp[...,1]>lp[...,2]+35)
    lab,k=ndimage.label(mask); sizes=ndimage.sum(mask,lab,range(1,k+1))
    print(f'{n} {t}: mask {int(mask.sum())} px of the band\'s {int(band.sum())}; joined patches of 50 px or more:')
    for i in np.argsort(-sizes):
        if sizes[i]<50: break
        yy,xx=np.where(lab==i+1); m=lab==i+1
        print(f'   {int(sizes[i])} px, x {xx.min()}..{xx.max()}, y {yy.min()}..{yy.max()}, mean R {r[m].mean():.0f} G {g[m].mean():.0f} B {b[m].mean():.0f}, G over R {g[m].sum()/r[m].sum():.3f}, B over R {b[m].sum()/r[m].sum():.3f}; counted px in it {int((lit&m).sum())} (stick px {int((lit&m&green).sum())}, not {int((lit&m&~green).sum())}); stick px lying over it {int((green&m).sum())}')
    lo=mask[350:360]; ys,xs=np.where(lo); print(f'   rows 350 to 359: {int(lo.sum())} px, x {xs.min()}..{xs.max()}')
