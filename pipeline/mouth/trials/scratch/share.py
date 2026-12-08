# share.py still x0,y0,x1,y1 : bar 3 on a game still: at the middle of the mouth the upper row's height over the opening's
# height. Teeth: green over red over 0.78 and Y over 80. In each column of the middle fifth of the upper row's width: the
# upper row is the first run of teeth (4 px or more) going down; the opening's top is that run's top less the dark px (Y under 45) right
# above it; the opening's bottom is the bottom of the last run of teeth under it (the lower row, whose foot the lip hides).
import sys, numpy as np
from PIL import Image
W=np.array([0.2126,0.7152,0.0722])
def read(p, box):
    x0,y0,x1,y1=box
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1,x0:x1]; l=a@W; gr=a[...,1]/np.maximum(a[...,0],1)
    teeth=(gr>0.78)&(l>80); dark=l<45
    cols=np.nonzero(teeth.sum(0)>=3)[0]
    if not len(cols): return None
    # the upper row's columns: those whose first tooth px lies in the upper half of the teeth's span
    ys=np.nonzero(teeth.any(1))[0]; mid=(ys.min()+ys.max())/2
    up=[c for c in cols if np.nonzero(teeth[:,c])[0][0]<mid]
    cx=int(np.median(up)); half=max(2,int(0.1*(max(up)-min(up))))
    out=[]
    def runs(col):
        r=[]; y=0; n=len(col)
        while y<n:
            if col[y]:
                e=y
                while e+1<n and col[e+1]: e+=1
                if e-y+1>=4: r.append((y,e))
                y=e+1
            else: y+=1
        return r
    for c in range(cx-half,cx+half+1):
        r=runs(teeth[:,c])
        if len(r)<2: continue
        top,e=r[0]; k=top
        while k-1>=0 and dark[k-1,c]: k-=1
        out.append(((e-top+1),(r[-1][1]-k+1),top-k))
    if not out: return None
    o=np.array(out,float)
    return dict(columns=len(o), upperRowPx=round(float(o[:,0].mean()),1), openingPx=round(float(o[:,1].mean()),1), darkAboveRowPx=round(float(o[:,2].mean()),1), share=round(float(o[:,0].sum()/o[:,1].sum()),3), midX=x0+cx)
if __name__=='__main__':
    box=[int(v) for v in sys.argv[2].split(',')]
    for p in sys.argv[1].split(','):
        print(p.split('/')[-1], read(p,box))
