# the row's own count, in plain steps (to be the same in the test): a picture 1280x720 scaled to 640x360 by Lanczos
# (3 lobes), blue px of the left half, their lower half by rows; a px is the corner of a 1 px checker when its 2x2 block
# reads as a checker by more than T in Lum and the block one px right and the block one px down read it turned over
import sys, numpy as np
from PIL import Image
T=2.0
def lanczos_half(a):
    # a: H x W x 3 float; out px i takes in px 2i-5 .. 2i+6 with weights of lanczos3 at (x+0.5-(2i+1))/2
    def w(): 
        x=(np.arange(-5,7)+0.5-1)/2; v=np.sinc(x)*np.sinc(x/3); v[np.abs(x)>=3]=0; return v
    k=w()
    def one(m,axis):
        m=np.moveaxis(m,axis,0); n=m.shape[0]//2; out=np.zeros((n,)+m.shape[1:])
        for i in range(n):
            idx=np.arange(2*i-5,2*i+7); ok=(idx>=0)&(idx<m.shape[0]); kk=k[ok]/k[ok].sum()
            out[i]=np.tensordot(kk,m[idx[ok]],axes=(0,0))
        return np.moveaxis(np.clip(np.rint(out),0,255),0,axis)
    return one(one(a,1),0)
def count(a):
    H,W=a.shape[:2]
    blue=(a[...,2]>a[...,0]*1.25)&(a[...,2]>a[...,1]*1.05)&(a[...,2]>40); blue[:,W//2:]=False
    ys=np.nonzero(blue)[0]; mid=np.sort(ys)[len(ys)//2]; low=blue&(np.indices(blue.shape)[0]>=mid)
    L=a@[0.2126,0.7152,0.0722]
    p,q,r,s=L[:-1,:-1],L[:-1,1:],L[1:,:-1],L[1:,1:]
    k=np.where(np.minimum(p,s)-np.maximum(q,r)>T,1,np.where(np.minimum(q,r)-np.maximum(p,s)>T,-1,0))
    c=np.zeros((H,W),bool); c[:-2,:-2]=(k[:-1,:-1]!=0)&(k[:-1,1:]==-k[:-1,:-1])&(k[1:,:-1]==-k[:-1,:-1])
    return int(low.sum()),int((c&low).sum()),int(blue.sum()),int((c&blue).sum())
for path in sys.argv[1:]:
    a=np.asarray(Image.open(path).convert('RGB')).astype(float)
    if a.shape[1]!=1280: a=np.asarray(Image.open(path).convert('RGB').resize((1280,720),Image.LANCZOS)).astype(float)
    for name,b in [('as drawn 1280x720',a),('scaled to 640x360 (mine)',lanczos_half(a)),('scaled to 640x360 (PIL)',np.asarray(Image.fromarray(a.astype(np.uint8)).resize((640,360),Image.LANCZOS)).astype(float))]:
        n,c,nb,cb=count(b); print(f'{path.split("/")[-1]} {name}: lower half of the left half\'s blue px {n}, corners of a 1 px checker {c} = {100*c/n:.2f} in 100; all the left half\'s blue {nb}, {cb} = {100*cb/nb:.2f} in 100')
