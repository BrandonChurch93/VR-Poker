"""The eye seen from the side, read by one rule on the sheet's tile and on the render: the dark shape (how wide,
how tall, its mean colour) and how much white shows, in the same window of each half of a pair made by
compose_pack.py (pixels of a 600 x 680 half; 2 pixels a millimetre).

    python3 pipeline/heads/donnie/side_eye.py <rest_side pair of the commit> <rest_side pair of the commit before>

Prints P3 (left half of the first pair), before (right half of the second), after (right half of the first).
"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
def read(im, off):
    a=np.asarray(im.convert('RGB')).astype(int)[272:312, off+105:off+150]
    lum=a.mean(2); chroma=a.max(2)-a.min(2); dark=(lum<100)&(chroma<62)
    lab,n=ndimage.label(dark); out={}
    if n:
        sz=ndimage.sum(dark,lab,range(1,n+1)); k=int(np.argmax(sz))+1; ys,xs=np.nonzero(lab==k)
        out=dict(darkShapeWidePx=int(xs.max()-xs.min()+1), darkShapeTallPx=int(ys.max()-ys.min()+1), darkShapePixels=int(sz[k-1]),
                 darkShapeMeanColour=[int(v) for v in a[lab==k].mean(0).round()], frontEdgeX=int(xs.min()+105), topY=int(ys.min()+272))
    white=(lum>120)&(chroma<50)
    out['whitePixels']=int(white.sum()); out['whiteDeepestRowPx']=int(white.sum(1).max())
    return out
r={}
for name,p,off in (('P3',sys.argv[1],0),('before',sys.argv[2],612),('after',sys.argv[1],612)):
    r[name]=read(Image.open(p),off)
print(json.dumps(r,indent=1))
