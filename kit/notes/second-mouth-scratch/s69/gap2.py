# SCRATCH gap2.py DARK SKIP names...: ONE rule for the copy and the build (B3292 (3)): the row = the connected px with Lum > 100 and G > 0.70 R round a seed px
# inside its middle tooth; from the row's outermost column, on each y of that column's span (1 px over and under), outward: up to SKIP px that are neither
# row nor dark, then the dark px (Lum < DARK) to their end; gap = the median over the y's (0 where no dark is met); share = gap / (row + both gaps).
import sys, numpy as np
from PIL import Image
from scipy import ndimage
DARK=float(sys.argv[1]); SKIP=int(sys.argv[2])
def read(name, path, box, seed=None):
    im=np.asarray(Image.open(path).convert('RGB').crop(box)).astype(float); R,G,B=im[...,0],im[...,1],im[...,2]; L=0.2126*R+0.7152*G+0.0722*B
    t=(L>100)&(G>0.70*R); lab,n=ndimage.label(t)
    if seed is None:
        hi=im.max(2); lo=im.min(2); p=(L>140)&((hi-lo)/(hi+1e-6)<0.3); p[:60]=False; p[150:]=False; l2,n2=ndimage.label(p); big=l2==(1+int(np.argmax(ndimage.sum(p,l2,range(1,n2+1)))))
        xs=np.where(big.any(0))[0]; xm=(xs[0]+xs[-1])//2; ys=np.where(big[:,xm])[0]; seed=((ys[0]+ys[-1])//2, xm)
    t=lab==lab[seed]; H,W=t.shape
    xs=np.where(t.any(0))[0]; x0,x1=xs[0],xs[-1]; out=[]
    for xe,d in ((x0,-1),(x1,1)):
        ys=np.where(t[:,xe])[0]; gaps=[]
        for y in range(ys[0]-1,ys[-1]+2):
            x=xe+d; skip=0
            while 0<=x<W and L[y,x]>=DARK and skip<SKIP: x+=d; skip+=1
            if not (0<=x<W) or L[y,x]>=DARK: gaps.append(0); continue
            while 0<=x<W and L[y,x]<DARK: x+=d
            gaps.append(abs(x-xe)-1)
        out.append(float(np.median(gaps)))
    w=(x1-x0+1)+out[0]+out[1]
    print('%-5s seed %s row x %d-%d (%d px, %d px in all), gaps left %.0f right %.0f px, mouth %.0f px: %.3f and %.3f of it'%(name,seed,x0,x1,x1-x0+1,int(t.sum()),out[0],out[1],w,out[0]/w,out[1]/w))
read('copy','/tmp/don/f3copy.png',(1640,440,1960,658),(66,155))
for n in sys.argv[3:]:
    p='/tmp/slit/st/%s_rough_laugh_26.3.png'%n if n=='olq' else '/tmp/s67/st/%s_rough_laugh_26.3.png'%n
    read(n,p,(642,443,962,661))
