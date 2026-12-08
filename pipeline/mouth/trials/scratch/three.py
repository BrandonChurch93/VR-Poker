# three.py still x0,y0,x1,y1 : at the laugh's peak, on a still: the opening (inside the lips' outline) is the connected
# region of teeth, black and the inside's reds between the lips, found as: teeth (g/r > 0.78 and Y > 80) plus the pixels
# darker than Y 60, grown from the teeth, inside the box. Reports the upper strip's width and the lower strip's width
# as shares of the opening's width, and the share of the opening darker than 20 of 255 (pure black) .
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W=np.array([0.2126,0.7152,0.0722])
def read(p, box, dark=60):
    x0,y0,x1,y1=box
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1,x0:x1]; l=a@W; gr=a[...,1]/np.maximum(a[...,0],1)
    teeth=(gr>0.78)&(l>80)
    lab,n=ndimage.label(teeth); 
    if n==0: return None
    sizes=ndimage.sum(teeth,lab,range(1,n+1)); keep=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>=20])
    inside=keep|(l<dark)
    lab2,n2=ndimage.label(inside); ids=np.unique(lab2[keep]); ids=ids[ids>0]
    opening=np.isin(lab2,ids)
    opening=ndimage.binary_fill_holes(opening)
    ys,xs=np.nonzero(opening); ow=xs.max()-xs.min()+1
    ty,tx=np.nonzero(keep); mid=(ty.min()+ty.max())/2
    labk,nk=ndimage.label(keep); 
    up=np.zeros_like(keep); lo=np.zeros_like(keep)
    for i in range(1,nk+1):
        m=labk==i; cy=np.nonzero(m)[0].mean()
        if cy<mid: up|=m
        else: lo|=m
    def width(m):
        c=np.nonzero(m.any(0))[0]; return (c.max()-c.min()+1) if len(c) else 0
    return dict(openingPx=int(opening.sum()), openingWidthPx=int(ow), upperStripWidth=round(width(up)/ow,3), lowerStripWidth=round(width(lo)/ow,3),
                pureBlackShare=round(float((l[opening]<20).mean()),3), darkerThan40Share=round(float((l[opening]<40).mean()),3), teethShare=round(float(keep.sum()/opening.sum()),3))
if __name__=='__main__':
    box=[int(v) for v in sys.argv[2].split(',')]
    for p in sys.argv[1].split(','): print(p.split('/')[-1], read(p,box))
