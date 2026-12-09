# SCRATCH B3902: tips of the pale shape's lower edge under his jaw, from the seat. lower edge y(x) = the lowest pale px
# of each column of the box; a tip = a place of that edge that stands 8 px or more lower than the edge's highest
# place on each side of it before a lower place is met (a peak of prominence >= 8 px).
import sys
from PIL import Image
import numpy as np
BOX=(585,425,705,500); ours=lambda R,G,B:(R>205)&(G>175)&(B>125)&(G-B<95)
def tips(path, prom=8):
    a=np.asarray(Image.open(path).convert('RGB').crop(BOX)).astype(int); m=ours(a[...,0],a[...,1],a[...,2])
    cols=np.where(m.any(axis=0))[0]; y=np.full(m.shape[1],-1)
    for x in cols: y[x]=np.where(m[:,x])[0].max()
    out=[]
    for x in cols:
        if y[x]<0: continue
        # peak: no higher value before dropping prom on both sides
        ok=True
        for d in (-1,1):
            lo=y[x]; k=x+d; side=False
            while 0<=k<len(y):
                if y[k]>y[x] or (y[k]==y[x] and d==-1): break
                lo=min(lo,y[k]); 
                if y[x]-lo>=prom: side=True; break
                k+=d
            else: side=True if True else side
            if not side and 0<=k<len(y): ok=False
        if ok: out.append((int(x)+BOX[0],int(y[x])+BOX[1]))
    return out, int(m.sum())
if __name__=='__main__':
    for p in sys.argv[1:]:
        t,n=tips(p); print(p.split('/')[-2]+'/'+p.split('/')[-1], n,'pale px;', len(t),'tips at', t)
