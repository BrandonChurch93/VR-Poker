#!/usr/bin/env python3
# edge19.py: run from the folder that holds out/ (the four pictures the test's copy handed out, run W2 = the make's place, film).
# The make's 19 counted film px on rows 337..342, each in the four pictures. Writes nothing but its print.
import numpy as np
from PIL import Image
o='out'; n='W2'; t='film'
A={k:np.asarray(Image.open(f'{o}/{n}.{t}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with','no','lip','alone')}
r,g,b=A['no'][...,0],A['no'][...,1],A['no'][...,2]; L=0.2126*r+0.7152*g+0.0722*b
H,W=L.shape; band=np.zeros((H,W),bool); band[168:360,160:480]=True
mask=band&(L>=115)&(g>=0.72*r)&(b>=0.48*r)
d=np.abs(A['with']-A['no']).max(axis=2); lit=mask&(d>12)&(np.arange(H)[:,None]<=345)
lum=lambda a:0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
isg=lambda a:(a[...,1]>a[...,0]+35)&(a[...,1]>a[...,2]+35)
ys,xs=np.where(lit); print('px',len(ys),'rows',ys.min(),ys.max(),'x',xs.min(),xs.max())
dl=lum(A['with'])[lit]-lum(A['no'])[lit]; print('luma with less luma without: least %.1f greatest %.1f, lighter on %d of %d'%(dl.min(),dl.max(),(dl>0).sum(),len(dl)))
print('stick px in the picture of the stick alone (G over R+35 and over B+35):',int(isg(A['alone'])[lit].sum()),'of',len(ys))
print('stick px in the flat picture with the head, same rule:',int(isg(A['lip'])[lit].sum()))
lp=A['lip'][lit]; print('flat picture with the head on them: R %d..%d G %d..%d B %d..%d'%(lp[:,0].min(),lp[:,0].max(),lp[:,1].min(),lp[:,1].max(),lp[:,2].min(),lp[:,2].max()))
for dy,nm in ((1,'one row under'),(2,'two rows under'),(-1,'one row over'),(-2,'two rows over')):
    q=isg(A['lip'])[ys+dy,xs]; print(nm,': stick px',int(q.sum()),'of',len(ys))
sg=isg(A['lip']); print('stick px (flat, with the head) in the band:',int((sg&band).sum()),'| on the mask:',int((sg&mask).sum()),'| on the mask above row 346:',int((sg&mask&(np.arange(H)[:,None]<=345)).sum()))
