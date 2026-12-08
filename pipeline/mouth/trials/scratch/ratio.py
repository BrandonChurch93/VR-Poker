# ratio.py still... : the upper row's middle Y over the cheek's middle Y at two places of the cheek (seat, 3x, the laugh's peak).
# The row is found in the still: the uppermost band of pale pixels in the mouth's window; the cheek's boxes stand off it
# as F1's box stands off F1's row ((a): 130 to 190 px to the left of the row's middle, 0 to 60 px above its top) and
# on the lit skin by the nose's fold ((b): 67 to 107 px to the left, 5 to 35 px above).
import sys, numpy as np
from PIL import Image
W=np.array([0.2126,0.7152,0.0722]); F1=167.5/100.2
def read(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    x0,y0,x1,y1=430,490,650,660
    t=a[y0:y1,x0:x1]; l=t@W; red=(t[...,0]-t[...,2])/np.maximum(t[...,0],1); m=(l>45)&(red<0.52)
    rows=m.sum(1); on=np.nonzero(rows>=25)[0]
    if not len(on): return None
    top=on[0]; end=top
    while end+1<len(rows) and rows[end+1]>=25: end+=1
    band=np.zeros_like(m); band[top:end+1]=m[top:end+1]
    xs=np.nonzero(band.any(0))[0]; xm=x0+int(np.median(np.nonzero(band)[1])); yt=y0+top
    row=float(np.median(l[band])); col=t[band].mean(0).round()
    c1=a[yt-60:yt, xm-190:xm-130].reshape(-1,3); c2=a[yt-35:yt-5, xm-107:xm-67].reshape(-1,3)
    return dict(px=int(band.sum()), rowTop=yt, rowBottom=y0+end, rowMidX=xm, Y=round(row,1), colour=[int(v) for v in col],
                a=round(float(np.median(c1@W)),1), b=round(float(np.median(c2@W)),1), aCol=[int(v) for v in c1.mean(0).round()], bCol=[int(v) for v in c2.mean(0).round()])
if __name__=='__main__':
    for p in sys.argv[1:]:
        r=read(p)
        if r is None: print(p,'no row'); continue
        print(p.split('/')[-2]+'/'+p.split('/')[-1], r, '(a)',round(r['Y']/r['a'],3),'of F1',round(r['Y']/r['a']/F1,3),'(b)',round(r['Y']/r['b'],3),'of F1',round(r['Y']/r['b']/F1,3))
