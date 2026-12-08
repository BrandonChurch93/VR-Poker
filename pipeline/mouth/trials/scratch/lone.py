import sys, numpy as np
from PIL import Image
from scipy import ndimage
# lone.py: px where the whole piece's paint shows and that do not belong to the opening (painted regions of 40 px or more);
# counted with the cigar's box (x 570..700, y 560..640 in the seat's stills at 3x) and without it
BOX=(570,560,700,640)
def count(pp, pl):
    a=np.asarray(Image.open(pp).convert('RGB')).astype(float); b=np.asarray(Image.open(pl).convert('RGB')).astype(float)
    m=np.abs(a-b).sum(2)>12; lab,n=ndimage.label(m,structure=np.ones((3,3)))
    if not n: return 0,0,[]
    sz=ndimage.sum(m,lab,range(1,n+1)); small=np.isin(lab,[i+1 for i in range(n) if sz[i]<40])
    ys,xs=np.nonzero(small); pts=[(int(x),int(y)) for x,y in zip(xs,ys)]
    out=[p for p in pts if not (BOX[0]<=p[0]<=BOX[2] and BOX[1]<=p[1]<=BOX[3])]
    return len(pts),len(out),pts
if __name__=='__main__':
    d=sys.argv[1]
    for f in sys.argv[2:]:
        for e in ('seat','seatB','seatD','seatC'):
            n,o,p=count(f'{d}/sal_rough_{e}_{f}painted.png',f'{d}/sal_rough_{e}_{f}plain.png'); print(f,e,'with the box',n,'without it',o,p[:14])
