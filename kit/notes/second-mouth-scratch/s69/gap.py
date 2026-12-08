# SCRATCH gap.py: the dark between each end of the upper row and the mouth's corner, on a 320x218 mouth crop as lit.
# Row's outline: the copy by copyends2's rule (G > 0.70 R, Lum > thr, round the middle tooth); a GL still by the page's paint rule on the lit px (Lum > 140, sat < 0.3), the largest piece.
# Walk: from the row's outermost column, on each y of that column's span (1 px over and under), outward: up to SKIP px that are neither tooth nor dark, then the dark px (Lum < DARK) to their end. gap = median over the y's of the whole distance (0 where no dark is met within SKIP).
import sys, numpy as np
from PIL import Image
from scipy import ndimage
DARK=float(sys.argv[1]); SKIP=int(sys.argv[2])
def read(name, path, box, kind, thr):
    im=np.asarray(Image.open(path).convert('RGB').crop(box)).astype(float); R,G,B=im[...,0],im[...,1],im[...,2]; L=0.2126*R+0.7152*G+0.0722*B
    if kind=='copy':
        t=(L>thr)&(G>0.70*R); m=np.zeros_like(t); m[45:90,60:260]=True; t&=m; lab,_=ndimage.label(t); t=lab==lab[66,155]
    else:
        hi=im.max(2); lo=im.min(2); t=(L>thr)&((hi-lo)/(hi+1e-6)<0.3); m=np.zeros_like(t); m[60:150,60:260]=True; t&=m; lab,n=ndimage.label(t); sz=ndimage.sum(t,lab,range(1,n+1)); t=lab==(1+int(np.argmax(sz)))
    xs=np.where(t.any(0))[0]; x0,x1=xs[0],xs[-1]; out=[]
    for xe,d in ((x0,-1),(x1,1)):
        ys=np.where(t[:,xe])[0]; gaps=[]
        for y in range(ys[0]-1,ys[-1]+2):
            x=xe+d; skip=0
            while 0<=x<320 and L[y,x]>=DARK and skip<SKIP: x+=d; skip+=1
            if not (0<=x<320) or L[y,x]>=DARK: gaps.append(0); continue
            while 0<=x<320 and L[y,x]<DARK: x+=d
            gaps.append(abs(x-xe)-1)
        out.append(float(np.median(gaps)))
    w=(x1-x0+1)+out[0]+out[1]
    print('%-5s row x %d-%d (%d px), gaps left %.0f right %.0f px, mouth %.0f px: %.3f and %.3f of it'%(name,x0,x1,x1-x0+1,out[0],out[1],w,out[0]/w,out[1]/w))
for thr in (100,120,140): read('copy@%d'%thr,'/tmp/don/f3copy.png',(1640,440,1960,658),'copy',thr)
for n in sys.argv[3:]:
    p='/tmp/slit/st/%s_rough_laugh_26.3.png'%n if n=='olq' else '/tmp/s67/st/%s_rough_laugh_26.3.png'%n
    read(n,p,(642,443,962,661),'page',140)
